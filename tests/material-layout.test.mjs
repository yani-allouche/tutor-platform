import assert from "node:assert/strict";
import test from "node:test";
import { documentView, placeMaterial } from "../lib/material-layout.ts";

test("new material fits beside existing work without covering it or changing zoom", () => {
  for (const zoom of [0.5, 1, 2]) {
    const view = { x: 70, y: 120, width: 1200 / zoom, height: 720 / zoom };
    const boxes = [{ ...view, width: 900 / zoom }];
    const source = { width: 600, height: 400 };
    const first = placeMaterial(source, view, boxes, zoom);
    assert.ok(first.x >= view.x + boxes[0].width);
    assert.ok(first.x + first.width <= view.x + view.width);
    assert.equal(first.width / first.height, 1.5);
    const next = placeMaterial(source, view, [...boxes, first], zoom);
    assert.ok(next.x >= first.x + first.width || next.y >= first.y + first.height ||
      next.y + next.height <= first.y);
  }
});

test("document pages fit the available viewport with one uniform scale", () => {
  for (const viewport of [{ width: 390, height: 680 }, { width: 1440, height: 810 }]) {
    for (const height of [450, 1350]) {
      const box = { width: 900, height, x: 25, y: 32 };
      const { scale, position } = documentView(box, viewport);
      const x = position.x + box.x * scale;
      const y = position.y + box.y * scale;
      assert.ok(x >= 71 && y >= 43);
      assert.ok(x + box.width * scale <= viewport.width - 23);
      assert.ok(y + height * scale <= viewport.height - 55);
    }
  }
});
