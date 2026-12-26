type Size = { width: number; height: number };
type Box = Size & { x: number; y: number };

export function documentView(box: Box, viewport: Size) {
  const width = Math.max(1, viewport.width - 96);
  const height = Math.max(1, viewport.height - 100);
  const scale = Math.min(width / box.width, height / box.height);
  return {
    scale,
    position: {
      x: 72 + (width - box.width * scale) / 2 - box.x * scale,
      y: 44 + (height - box.height * scale) / 2 - box.y * scale
    }
  };
}

// Work in board units. Prefer visible space beside existing content, then pan just enough.
export function placeMaterial(source: Size, view: Box, boxes: Box[], zoom: number) {
  const gap = 24 / zoom;
  const left = Math.max(0, view.x + 80 / zoom);
  const top = Math.max(0, view.y + 52 / zoom);
  const right = view.x + view.width - gap;
  const bottom = view.y + view.height - 68 / zoom;
  let scale = Math.min(Math.max(160 / zoom, (right - left) * 0.42) / source.width,
    Math.max(140 / zoom, (bottom - top) * 0.7) / source.height);
  const edge = boxes.reduce((max, b) => Math.max(max, b.x + b.width + gap), left);
  if (right - edge >= 180 / zoom) scale = Math.min(scale, (right - edge) / source.width);
  const width = source.width * scale;
  const height = source.height * scale;
  const midY = Math.max(top, (top + bottom - height) / 2);
  const starts = [left, ...boxes.map(b => b.x + b.width + gap).filter(x => x >= left)];
  const rows = [midY, top, ...boxes.map(b => b.y + b.height + gap).filter(y => y >= top)];
  const clear = (x: number, y: number) => boxes.every(b =>
    x >= b.x + b.width + gap || y >= b.y + b.height + gap ||
    x + width + gap <= b.x || y + height + gap <= b.y);
  let x = edge;
  let y = midY;
  if (!boxes.length) x = Math.max(left, (left + right - width) / 2);
  else {
    for (const row of rows) {
      if (row + height > bottom) continue;
      const start = starts.find(col => col + width <= right && clear(col, row));
      if (start !== undefined) {
        x = start;
        y = row;
        break;
      }
    }
  }
  return { x, y, width, height };
}
