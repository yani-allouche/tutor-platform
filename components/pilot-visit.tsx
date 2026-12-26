"use client";

import { track } from "@vercel/analytics";
import { useEffect } from "react";

const channels = ["invite", "referral", "linkedin", "facebook", "reddit"];

export function PilotVisit() {
  useEffect(() => {
    const source = new URLSearchParams(window.location.search).get("via");
    if (!source || !channels.includes(source)) return;
    try {
      const key = "tutor-platform:pilot-visit";
      if (sessionStorage.getItem(key)) return;
      track("pilot_visit", { source });
      sessionStorage.setItem(key, "1");
    } catch {
      // The landing page also works with browser storage disabled.
    }
  }, []);
  return null;
}
