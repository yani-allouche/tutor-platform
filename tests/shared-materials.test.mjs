import assert from "node:assert/strict";
import test from "node:test";
import { sharedMaterialPath } from "../lib/shared-materials.ts";
import { sanitizeAnalyticsEvent } from "../lib/analytics.ts";

test("reader material signing requires matching lesson, board, file and path", () => {
  const file = { id: "f", lesson_id: "lesson", board_id: "board", storage_url: "lesson/board/one.pdf" };
  const object = { board_id: "board", data: { fileId: file.id, storagePath: file.storage_url } };
  assert.equal(sharedMaterialPath("lesson", object, file), file.storage_url);
  assert.equal(sharedMaterialPath("lesson", object), null);
  for (const change of [{ id: "other" }, { lesson_id: "other" }, { board_id: "other" }, { storage_url: "different" }]) {
    assert.equal(sharedMaterialPath("lesson", object, { ...file, ...change }), null);
  }
  for (const path of ["other/board/file", "lesson/other/file", "lesson/board/../secret", "lesson/board/%2e%2e"]) {
    assert.equal(sharedMaterialPath("lesson", { ...object, data: { fileId: "f", storagePath: path } },
      { ...file, storage_url: path }), null);
  }
});

test("invitation and reader URLs never enter analytics", () => {
  for (const path of ["/shared/invite#secret", "/shared?invite=private"]) {
    assert.equal(sanitizeAnalyticsEvent({ type: "pageview", url: "https://example.invalid" + path }), null);
  }
});
