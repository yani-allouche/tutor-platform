import assert from "node:assert/strict";
import test from "node:test";
import { isFeedbackAnswer, responses } from "../lib/feedback.ts";

test("feedback accepts each displayed choice from each supported source", () => {
  for (const source of ["demo", "guest", "workspace"]) {
    for (const choice of Object.keys(responses)) {
      assert.equal(isFeedbackAnswer({ source, choice }), true);
    }
  }
});

test("feedback rejects unknown values, extra data and malformed payloads", () => {
  for (const value of [
    null, [], {}, "ready", { source: "demo" }, { choice: "ready" },
    { source: "student", choice: "ready" }, { source: "demo", choice: "constructor" },
    { source: "guest", choice: "__proto__" }, { source: "demo", choice: ["ready"] },
    { source: "workspace", choice: "other", notes: "extra" }
  ]) {
    assert.equal(isFeedbackAnswer(value), false);
  }
});
