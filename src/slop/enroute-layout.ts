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
export class Layout {
  private occupied: Box[] = [];
  private tracks: Box[] = [];
  private readonly frame: [number, number, number, number];
  constructor(frame: [number, number, number, number]) {
    this.frame = frame;
  }
  reserve(center: Point, width: number, height: number, angle = 0) {
    this.occupied.push({ center, width, height, angle });
  }
  track(center: Point, width: number, angle: number) {
    this.tracks.push({ center, width, height: 1.8, angle });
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
      const [x, y] = center;
      const outside =
        x - width / 2 < left ||
        y - height / 2 < top ||
        x + width / 2 > right ||
        y + height / 2 > bottom;
      const score =
        index +
        (outside ? 180 : 0) +
        this.occupied.filter((other) => overlaps(box, other)).length * 100 +
        (avoidTracks
          ? this.tracks.filter((other) => overlaps(box, other)).length * 16
          : 0);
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
