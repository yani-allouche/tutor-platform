"use client";

import { useEffect, useRef, useState } from "react";
import { BrandMark } from "@/components/brand-mark";

export default function Invitation() {
  const token = useRef("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  useEffect(() => {
    if (!location.hash) return;
    token.current = location.hash.slice(1);
    history.replaceState(null, "", "/shared/invite");
  }, []);

  async function accept() {
    setPending(true);
    try {
      const response = await fetch("/shared/accept", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token: token.current })
      });
      if (response.ok) {
        const { id } = await response.json();
        location.replace(`/shared?invite=${encodeURIComponent(id)}`);
        return;
      }
      setError("This invitation is invalid, expired or already used. Ask your tutor for another invitation.");
    } catch {
      setError("Could not open this lesson. Try again.");
    }
    setPending(false);
  }

  return (
    <main className="mx-auto mt-20 max-w-md space-y-4 rounded-lg bg-white p-6">
      <BrandMark />
      <h1 className="text-xl font-semibold">Your tutor shared a lesson</h1>
      <p className="text-sm text-slate-600">Sign in with this invitation to view the lesson and its materials.</p>
      <button className="btn-primary" disabled={pending} onClick={accept}>Open lesson</button>
      {error && <p role="alert">{error}</p>}
    </main>
  );
}
