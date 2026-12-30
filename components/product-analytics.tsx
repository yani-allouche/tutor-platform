"use client";

import { Analytics } from "@vercel/analytics/next";
import { track } from "@vercel/analytics";
import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { sanitizeAnalyticsEvent } from "@/lib/analytics";

export function ProductAnalytics() {
  const pathname = usePathname();

  useEffect(() => {
    if (pathname !== "/dashboard") return;
    try {
      if (!document.cookie.split("; ").includes("tutor_signup=1")) return;
      document.cookie = "tutor_signup=; Path=/; Max-Age=0; SameSite=Lax";
      track("signup_completed");
    } catch {
      // Analytics is optional, even when browser storage is blocked.
    }
  }, [pathname]);

  return pathname.startsWith("/shared") ? null : <Analytics beforeSend={sanitizeAnalyticsEvent} />;
}
