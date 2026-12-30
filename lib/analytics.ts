import { track, type BeforeSendEvent } from "@vercel/analytics";

const lastUseKey = "tutor-platform:whiteboard-use-day";

export function sanitizeAnalyticsEvent(event: BeforeSendEvent) {
  try {
    const url = new URL(event.url);
    if (url.pathname.startsWith("/shared")) return null;
    const path = url.pathname.replace(/^\/(lessons|students)\/(?!new(?:\/|$))[^/]+/, "/$1/[id]");
    return { ...event, url: url.origin + path };
  } catch {
    return null;
  }
}

export function recordWhiteboardUse() {
  try {
    const today = new Date().toISOString().slice(0, 10);
    const previous = window.localStorage.getItem(lastUseKey);
    if (previous && previous >= today) return;

    window.localStorage.setItem(lastUseKey, today);
    track(previous ? "whiteboard_return" : "whiteboard_first_use");
  } catch {
    // Unavailable storage or analytics must never interrupt the editor.
  }
}
