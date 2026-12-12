import type { Point } from "./enroute-model.ts";

const rad = Math.PI / 180;
export const round = (n: number) => +n.toFixed(2);
export const pair = ([x, y]: Point) => `${round(x)},${round(y)}`;
export function offset([x, y]: Point, [dx, dy]: Point): Point {
  return [x + dx, y + dy];
}
export function legGeometry(a: Point, b: Point) {
  const dx = b[0] - a[0],
    dy = b[1] - a[1],
    length = Math.hypot(dx, dy);
  if (length < 0.01) {
    throw new Error(`Coincident route endpoints at ${pair(a)}`);
  }
  const angle = Math.atan2(dy, dx) / rad;
  const sign = dx < 0 ? -1 : 1;
  return {
    length,
    angle,
    sign,
    upright: angle - (dx < 0 ? Math.sign(angle) * 180 : 0),
    at: (along: number, gap = 0): Point => [
      a[0] + (along * dx - sign * gap * dy) / length,
      a[1] + (along * dy + sign * gap * dx) / length,
    ],
  };
}

type Box = { center: Point; width: number; height: number; angle: number };
function overlaps(a: Box, b: Box) {
  const x = a.center[0] - b.center[0],
    y = a.center[1] - b.center[1];
  if (2 * Math.hypot(x, y) > a.width + a.height + b.width + b.height) {
    return false;
  }
  // Project both oriented rectangles on the four separating axes.
  for (const axis of [a.angle, a.angle + 90, b.angle, b.angle + 90]) {
    const extent = (box: Box) =>
      Math.abs(Math.cos((box.angle - axis) * rad)) * box.width +
      Math.abs(Math.sin((box.angle - axis) * rad)) * box.height;
    if (
      2 * Math.abs(x * Math.cos(axis * rad) + y * Math.sin(axis * rad)) >=
      extent(a) + extent(b)
    ) {
      return false;
    }
  }
  return true;
}
// The broad phase uses the envelope of each rotated box. The separating-axis
// test still decides whether two labels actually collide.
function bounds({ center: [x, y], width, height, angle }: Box) {
  const c = Math.abs(Math.cos(angle * rad)),
    s = Math.abs(Math.sin(angle * rad));
  const dx = (c * width + s * height) / 2,
    dy = (s * width + c * height) / 2;
  return { x1: x - dx, y1: y - dy, x2: x + dx, y2: y + dy };
}

class SpatialIndex {
  private buckets = new Map<string, Box[]>();
  private large: Box[] = [];
  private all: Box[] = [];

  private cells(box: Box) {
    const { x1, y1, x2, y2 } = bounds(box);
    const [left, top, right, bottom] = [x1, y1, x2, y2].map((n) =>
      Math.floor(n / 64),
    );
    // Keep long tracks out of thousands of cells.
    if (
      ![left, top, right, bottom].every(Number.isSafeInteger) ||
      (right - left + 1) * (bottom - top + 1) > 256
    ) {
      return;
    }
    const keys: string[] = [];
    for (let i = left; i <= right; i++) {
      for (let j = top; j <= bottom; j++) keys.push(`${i},${j}`);
    }
    return keys;
  }

  add(box: Box) {
    this.all.push(box);
    const keys = this.cells(box);
    if (!keys) {
      this.large.push(box);
      return;
    }
    for (const key of keys) {
      const bucket = this.buckets.get(key);
      if (bucket) {
        bucket.push(box);
      } else {
        this.buckets.set(key, [box]);
      }
    }
  }

  collisions(box: Box) {
    const keys = this.cells(box);
    const nearby = new Set(this.large);
    for (const key of keys ?? []) {
      for (const other of this.buckets.get(key) ?? []) nearby.add(other);
    }
    let count = 0;
    for (const other of keys ? nearby : this.all) {
      if (overlaps(box, other)) count++;
    }
    return count;
  }
}

export class Layout {
  private occupied = new SpatialIndex();
  private tracks = new SpatialIndex();
  private readonly frame: [number, number, number, number];
  constructor(frame: [number, number, number, number]) {
    this.frame = frame;
  }
  reserve(center: Point, width: number, height: number, angle = 0) {
    this.occupied.add({ center, width, height, angle });
  }
  track(center: Point, width: number, angle: number) {
    this.tracks.add({ center, width, height: 1.8, angle });
  }
  place(
    points: Point[],
    width: number,
    height: number,
    angle = 0,
    avoidTracks = false,
  ) {
    const [left, top, right, bottom] = this.frame;
    let best = points[0],
      cost = Infinity;
    for (const [index, center] of points.entries()) {
      const box = { center, width, height, angle };
      const { x1, y1, x2, y2 } = bounds(box);
      const overflow = Math.max(
        0,
        left - x1,
        top - y1,
        x2 - right,
        y2 - bottom,
      );
      const score =
        index +
        (overflow > 1e-6 ? 500 + overflow : 0) +
        this.occupied.collisions(box) * 100 +
        (avoidTracks ? this.tracks.collisions(box) * 16 : 0);
      if (score < cost) {
        best = center;
        cost = score;
      }
      if (!cost) {
        break;
      }
    }
    this.reserve(best, width, height, angle);
    return best;
  }
}
