"use client";

import { Share2, X } from "lucide-react";
import { useRef, useState } from "react";

type Invitation = { id: string; email: string; expires_at: string };

export function ShareLesson({ lessonId, disabled, save }: {
  lessonId: string;
  disabled: boolean;
  save: () => Promise<boolean>;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [invites, setInvites] = useState<Invitation[]>([]);
  const [pending, setPending] = useState(false);
  const [canSend, setCanSend] = useState<boolean | null>(null);
  const [message, setMessage] = useState("");
  const [email, setEmail] = useState("");

  async function request(method: "GET" | "POST" | "DELETE", id?: string) {
    if (pending || (method === "POST" && !canSend)) return;
    if (method === "GET") setCanSend(null);
    setPending(true);
    setMessage("");
    try {
      if (method === "POST" && !await save()) {
        setMessage("The lesson could not be saved. No invitation was sent.");
        return;
      }
      const response = await fetch(`/api/lessons/${lessonId}/invitations`, {
        method, cache: "no-store",
        headers: { "Content-Type": "application/json" },
        body: method === "GET" ? undefined : JSON.stringify(id ? { id } : { email })
      });
      const data = await response.json();
      if (!response.ok) {
        if (data.canSend === false) setCanSend(false);
        else setMessage(data.error);
      } else if (method === "GET") {
        setCanSend(data.canSend === true);
        setInvites(data.invitations);
      } else if (method === "POST") {
        setInvites(current => [data.invitation, ...current]);
        setEmail("");
        setMessage("Invitation sent.");
      } else {
        setInvites(current => current.filter(invite => invite.id !== id));
        setMessage("Access revoked.");
      }
    } catch {
      setMessage("Could not reach the sharing service. Try again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <>
      <button className="btn-primary px-3 py-2" disabled={disabled || pending}
        onClick={() => { dialog.current?.showModal(); void request("GET"); }}>
        <Share2 size={16} aria-hidden /> Share lesson
      </button>
      <dialog ref={dialog} aria-labelledby="share-title" className="m-auto w-[min(28rem,92vw)] rounded-lg p-5 text-ink shadow-xl backdrop:bg-black/30">
        <div className="flex items-center justify-between">
          <h2 id="share-title" className="text-lg font-semibold">Share lesson</h2>
          <button aria-label="Close sharing" onClick={() => dialog.current?.close()} className="rounded p-2 hover:bg-mist"><X size={18} /></button>
        </div>
        <p className="my-3 text-sm text-slate-600">Your student can view all pages, materials and saved edits in this lesson for seven days. They cannot edit them.</p>
        {canSend === false && (
          <p role="status" className="mb-3 rounded-md bg-amber-50 p-3 text-sm text-amber-900">
            Email invitations are currently unavailable. You can still revoke existing access.
          </p>
        )}
        <form className="space-y-3" onSubmit={event => { event.preventDefault(); void request("POST"); }}>
          <label className="label" htmlFor="student-email">Student email</label>
          <input className="field" id="student-email" type="email" required autoComplete="off" maxLength={254}
            disabled={!canSend || pending} value={email} onChange={event => setEmail(event.target.value)} />
          <button className="btn-primary w-full disabled:opacity-50" disabled={!canSend || pending}>Send invitation</button>
        </form>
        <p role="status" className="mt-2 text-sm">{message}</p>
        {invites.map(invite => (
          <div className="mt-3 flex items-center justify-between gap-3 border-t pt-3 text-sm" key={invite.id}>
            <div className="min-w-0">
              <p className="break-all">{invite.email}</p>
              <p className="text-xs text-slate-500">Expires {new Date(invite.expires_at).toLocaleDateString()}</p>
            </div>
            <button disabled={pending} className="p-2 text-coral" onClick={() => void request("DELETE", invite.id)}>Revoke</button>
          </div>
        ))}
      </dialog>
    </>
  );
}
