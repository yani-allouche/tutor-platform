import assert from "node:assert/strict";
import test from "node:test";
import { recordWhiteboardUse, sanitizeAnalyticsEvent } from "../lib/analytics.ts";

test("analytics URLs omit identifiers, query strings and fragments", () => {
  const origin = "https://example.invalid";
  for (const [path, expected] of [
    ["/lessons/private?student=hidden#page", "/lessons/[id]"],
    ["/students/private/edit", "/students/[id]/edit"],
    ["/signup?error=private", "/signup"],
    ["/lessons/new", "/lessons/new"]
  ]) {
    const event = { type: "event", url: origin + path };
    assert.equal(sanitizeAnalyticsEvent(event).url, origin + expected);
  }
  assert.equal(sanitizeAnalyticsEvent({ type: "pageview", url: "invalid" }), null);
});

test("only the first edit per UTC day counts and no event properties are sent", (t) => {
  const events = [];
  const store = new Map();
  t.after(() => { delete globalThis.window; });
  globalThis.window = {
    localStorage: {
      getItem: key => store.get(key) ?? null,
      setItem: (key, value) => store.set(key, value)
    },
    va: (kind, payload) => events.push([kind, payload])
  };
  t.mock.timers.enable({ apis: ["Date"], now: Date.UTC(2026, 0, 1) });
  recordWhiteboardUse();
  recordWhiteboardUse();
  assert.deepEqual([...store.values()], ["2026-01-01"]);
  t.mock.timers.tick(86400000);
  recordWhiteboardUse();
  recordWhiteboardUse();
  assert.deepEqual(events, [
    ["event", { name: "whiteboard_first_use", options: undefined }],
    ["event", { name: "whiteboard_return", options: undefined }]
  ]);
  window.localStorage = null;
  assert.doesNotThrow(recordWhiteboardUse);
  assert.equal(events.length, 2);
});
