"use client";

import { useRef, useState } from "react";
import { MessageSquare, X } from "lucide-react";
import { responses } from "@/lib/feedback";
import { track } from "@vercel/analytics";

export function Feedback({ source }: { source: "demo" | "guest" | "workspace" }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [status, setStatus] = useState<"idle" | "sending" | "done" | "error">("idle");

  async function submit(choice: string) {
    setStatus("sending");
    try {
      const result = await fetch("/api/feedback", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ source, choice }), signal: AbortSignal.timeout(10000)
      });
      const saved = result.status === 204;
      setStatus(saved ? "done" : "error");
      if (saved) {
        try { track("lesson_feedback", { source, choice }); } catch { /* Already recorded by the server. */ }
      }
    } catch {
      setStatus("error");
    }
  }

  return (
    <>
      <button className="flex items-center gap-1 rounded-md p-2 text-sm font-medium text-leaf hover:bg-emerald-50" onClick={() => dialog.current?.showModal()}>
        <MessageSquare size={16}/> Feedback
      </button>
      <dialog ref={dialog} aria-label="Lesson feedback" className="m-auto w-[min(94vw,420px)] rounded-2xl p-6 text-ink shadow-xl backdrop:bg-black/40">
        <div className="flex items-center justify-between gap-4">
          <h2 className="text-lg font-semibold">{status === "done" ? "Thanks for your feedback!" : "How did the workspace fit your lesson?"}</h2>
          <button onClick={() => dialog.current?.close()} aria-label="Close feedback" className="p-2"><X size={18}/></button>
        </div>
        {status === "done" ? <button className="btn-primary mt-5" onClick={() => dialog.current?.close()}>Continue</button> : (
          <form onSubmit={event => {
            event.preventDefault();
            void submit(String(new FormData(event.currentTarget).get("choice")));
          }}>
            <p className="my-4 text-sm text-slate-600">Choose one answer. No lesson content is included.</p>
            {Object.entries(responses).map(([key, text]) => (
              <label key={key} className="flex cursor-pointer gap-3 rounded-lg py-2 text-sm">
                <input type="radio" name="choice" value={key} required className="accent-leaf"/>{text}
              </label>
            ))}
            {status === "error" && <p role="alert" className="text-sm text-red-700">Could not send. Please retry.</p>}
            <button disabled={status === "sending"} className="btn-primary mt-4 w-full">{status === "sending" ? "Sending…" : "Send feedback"}</button>
          </form>
        )}
      </dialog>
    </>
  );
}
