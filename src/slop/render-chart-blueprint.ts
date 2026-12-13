// node src/slop/render-chart-blueprint.ts chart.yaml output.svg
// node src/slop/render-chart-blueprint.ts [--check] [elo|ehi|terminal|ANNEX ...]
// node src/slop/render-chart-blueprint.ts --test
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import {
  copyFile,
  mkdtemp,
  readdir,
  readFile,
  rm,
  writeFile,
} from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { create } from "xmlbuilder2";
import { parse } from "yaml";
import { z } from "zod/mini";

// Coordinates, tracks and label placement

const rad = Math.PI / 180;
const round = (n: number) => +n.toFixed(2);
const pair = ([x, y]: Point) => `${round(x)},${round(y)}`;
function offset([x, y]: Point, [dx, dy]: Point): Point {
  return [x + dx, y + dy];
}
function legGeometry(a: Point, b: Point) {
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

type Box = {
  center: Point;
  width: number;
  height: number;
  angle: number;
  weight?: number;
};
function penetration(a: Box, b: Box) {
  const x = a.center[0] - b.center[0],
    y = a.center[1] - b.center[1];
  if (2 * Math.hypot(x, y) > a.width + a.height + b.width + b.height) return 0;
  let depth = 1;
  for (const axis of [a.angle, a.angle + 90, b.angle, b.angle + 90]) {
    const extent = (box: Box) =>
      Math.abs(Math.cos((box.angle - axis) * rad)) * box.width +
      Math.abs(Math.sin((box.angle - axis) * rad)) * box.height;
    const distance = Math.abs(
      x * Math.cos(axis * rad) + y * Math.sin(axis * rad),
    );
    const u = extent(a),
      v = extent(b);
    const overlap = (u + v) / 2 - distance;
    if (overlap <= 0) return 0;
    depth = Math.min(depth, overlap / Math.min(u, v));
  }
  return depth;
}
const overlaps = (a: Box, b: Box) => penetration(a, b) > 0;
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

  collisions(box: Box, weighted = false) {
    const keys = this.cells(box);
    const nearby = new Set(this.large);
    for (const key of keys ?? []) {
      for (const other of this.buckets.get(key) ?? []) nearby.add(other);
    }
    let count = 0;
    for (const other of keys ? nearby : this.all) {
      if (other.weight === 0) continue;
      const depth = penetration(box, other);
      if (depth > 0) {
        count += (other.weight ?? 1) * (weighted ? 0.12 + depth : 1);
      }
    }
    return count;
  }
}

class Layout {
  private occupied = new SpatialIndex();
  private tracks = new SpatialIndex();
  private readonly frame: [number, number, number, number];
  constructor(frame: [number, number, number, number]) {
    this.frame = frame;
  }
  reserve(center: Point, width: number, height: number, angle = 0, weight = 1) {
    const box = { center, width, height, angle, weight };
    this.occupied.add(box);
    return box;
  }
  refine(box: Box, options: Point[], avoidTracks: boolean) {
    if (
      !options.length ||
      (this.occupied.collisions(box) <= 1 &&
        (!avoidTracks || !this.tracks.collisions(box)))
    ) {
      return box;
    }
    const [left, top, right, bottom] = this.frame;
    box.weight = 0;
    const score = (candidate: Box) => {
      const { x1, x2, y1, y2 } = bounds(candidate);
      const overflow = Math.max(
        0,
        left - x1,
        top - y1,
        x2 - right,
        y2 - bottom,
      );
      const hit = this.occupied.collisions(candidate, true);
      const crossings = avoidTracks ? this.tracks.collisions(candidate) : 0;
      return (overflow > 0 ? 500 + overflow : 0) + hit * 100 + crossings * 18;
    };
    let best = box,
      cost = score(box);
    for (const [index, center] of options.entries()) {
      const candidate = { ...box, center, weight: 1 };
      const value = score(candidate) + index * 0.025;
      if (value >= cost) continue;
      cost = value;
      best = candidate;
      if (value < 1) break;
    }
    if (best === box) {
      box.weight = 1;
    } else {
      this.occupied.add(best);
    }
    return best;
  }
  track(center: Point, width: number, angle: number) {
    this.tracks.add({ center, width, height: 1.8, angle });
  }
  // Secondary annotations may be omitted where all candidate positions
  // would obscure a higher-priority symbol or extend beyond the neatline.
  tryPlace(points: Point[], width: number, height: number, angle = 0) {
    const [left, top, right, bottom] = this.frame;
    for (const center of points) {
      const box = { center, width, height, angle };
      const { x1, y1, x2, y2 } = bounds(box);
      if (x1 < left || x2 > right || y1 < top || y2 > bottom) continue;
      if (this.occupied.collisions(box) === 0) {
        this.occupied.add(box);
        return center;
      }
    }
    return undefined;
  }
  place(
    points: Point[],
    width: number,
    height: number,
    angle = 0,
    avoidTracks = false,
    defer = false,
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
    if (!defer) this.reserve(best, width, height, angle);
    return best;
  }
}

const number = z.number();
const positive = number.check(z.positive());
const pointSchema = z.tuple([number, number]);
const name = z.string().check(z.minLength(1));
const chartAliases = z._default(
  z.array(z.string().check(z.regex(/^A[A-Z]{3}$/))),
  [],
);
const coordinate = name.check(z.regex(/^[NS]\d+(?:\.\d+)? [EW]\d+(?:\.\d+)?$/));
const projectionSchema = z.strictObject({
  origin: coordinate,
  at: pointSchema,
  north: pointSchema,
  east: pointSchema,
});
type Point = [number, number];
function degrees(value: string): Point {
  const [lat, lon] = coordinate.parse(value).split(" ");
  const latitude = Number(lat.slice(1)),
    longitude = Number(lon.slice(1));
  if (latitude > 90 || longitude > 180) {
    throw new Error(`Invalid geographic position: ${value}`);
  }
  return [
    lat[0] === "S" ? -latitude : latitude,
    lon[0] === "W" ? -longitude : longitude,
  ];
}

// Tangent equidistant conic. The two basis vectors account for rotation and
// unequal scan scales. No airway course or published distance is inferred.
function projection({
  origin,
  at,
  north,
  east,
}: z.infer<typeof projectionSchema>) {
  const [lat, lon] = degrees(origin);

  const n = Math.sin(lat * rad);
  if (
    Math.abs(east[0] * north[1] - east[1] * north[0]) < 1e-8 ||
    Math.abs(lat) === 90
  ) {
    throw new Error("Degenerate chart calibration");
  }
  return (latitude: number, longitude: number): Point => {
    const delta = ((longitude - lon + 540) % 360) - 180;
    const theta = delta * rad * n;
    const radius = n === 0 ? 0 : 1 / Math.tan(lat * rad) / rad;
    const x = n === 0 ? delta : (radius + lat - latitude) * Math.sin(theta);
    const y =
      radius * (1 - Math.cos(theta)) + (latitude - lat) * Math.cos(theta);
    return [
      at[0] + x * east[0] + y * north[0],
      at[1] + x * east[1] + y * north[1],
    ];
  };
}

const arcSchema = z._default(
  z.array(
    z.strictObject({
      edge: z.int().check(z.minimum(1)),
      radius: positive,
      clockwise: z.boolean(),
      major: z.optional(z.boolean()),
    }),
  ),
  [],
);

const arcPath = (
  name: string,
  points: Point[],
  segments: z.infer<typeof arcSchema>,
) => {
  const arcs = new Map(segments.map((arc) => [arc.edge, arc]));
  if (
    arcs.size !== segments.length ||
    segments.some((a) => a.edge >= points.length)
  ) {
    throw new Error(`Invalid arc edge on ${name}`);
  }
  const edges = points.slice(1).map((b, i) => {
    const arc = arcs.get(i + 1);
    if (!arc) return `L${pair(b)}`;
    if (legGeometry(points[i], b).length > 2 * arc.radius + 0.01) {
      throw new Error(`Radius too small on ${name} edge ${i + 1}`);
    }
    return `A${arc.radius} ${arc.radius} 0 ${arc.major ? 1 : 0} ${arc.clockwise ? 1 : 0} ${pair(b)}`;
  });
  return `M${pair(points[0])}${edges.join("")}`;
};

// Enroute charts

function compileEnroute(input: unknown, metric: (key: string) => number) {
  const list = z.array(name);
  const lines = z.array(z.array(coordinate).check(z.minLength(2)));
  const labelSchema = z.array(
    z.strictObject({ at: coordinate, text: name, angle: z.optional(number) }),
  );
  const course = z.optional(z.int().check(z.minimum(0), z.maximum(360)));
  const legFields = {
    designator: z.optional(z.enum(["forward", "reverse", "both"])),
    courseAtStart: course,
    courseAtEnd: course,
    distance: z.optional(positive),
    total: z.optional(positive),
    totalToward: z.optional(z.enum(["start", "end", "both"])),
    mea: z.optional(name),
    maa: z.optional(name),
    direction: z.optional(z.enum(["forward", "reverse", "both"])),
    detail: z.optional(
      z.strictObject({
        key: name,
        at: coordinate,
        angle: z.optional(number),
        shared: z.optional(z.strictObject({ route: name, mea: name })),
        minimum: z.optional(name),
      }),
    ),
    endBar: z.optional(z.enum(["start", "end", "both"])),
    note: z.optional(name),
    noteAt: z.optional(z.enum(["start", "end"])),
    bulletin: z.optional(
      z.strictObject({
        text: name,
        along: number.check(z.minimum(0), z.maximum(1)),
      }),
    ),
    levels: z.optional(z.enum(["odd", "even"])),
    levelsToward: z.optional(z.enum(["start", "end"])),
  };
  const leg = z.strictObject(legFields);
  const fix = z.strictObject({
    at: coordinate,
    reporting: z.optional(z.enum(["optional", "compulsory"])),
    type: z.optional(z.enum(["rnav", "intersection"])),
    onRequest: z.optional(name),
    flyOver: z.optional(z.boolean()),
  });
  const enrouteSchema = z.strictObject({
    type: z.literal("enr"),
    id: name,
    aliases: chartAliases,
    title: name,
    canvas: z.tuple([positive, positive]),
    viewport: z.optional(z.tuple([number, number, positive])),
    frame: z.tuple([number, number, number, number]),
    projection: projectionSchema,
    grid: z._default(
      z.strictObject({
        latitudes: z.array(number),
        longitudes: z.array(number),
      }),
      { latitudes: [], longitudes: [] },
    ),
    terrain: z.prefault(
      z.strictObject({
        water: z.optional(
          z.union([z.literal(true), z.strictObject({ name, at: coordinate })]),
        ),
        land: z._default(lines, []),
        lakes: z._default(lines, []),
      }),
      {},
    ),
    adjacentCharts: z._default(labelSchema, []),
    variation: z._default(
      z.array(
        z.strictObject({ via: z.array(coordinate), labels: labelSchema }),
      ),
      [],
    ),
    holds: z._default(
      z.array(
        z.strictObject({
          fix: name,
          toward: name,
          position: z.optional(z.enum(["between", "before", "after"])),
          outbound: z.optional(z.enum(["toward", "away"])),
          dmeInside: z.optional(z.boolean()),
          side: z.enum(["left", "right"]),
          dme: z.optional(z.tuple([positive, positive])),
          note: z.optional(name),
        }),
      ),
      [],
    ),
    insets: z._default(
      z.array(z.strictObject({ northWest: coordinate, southEast: coordinate })),
      [],
    ),
    moras: z._default(
      z.array(z.strictObject({ at: coordinate, altitude: positive })),
      [],
    ),
    fixes: z.record(name, z.union([coordinate, fix])),
    exits: z._default(z.record(name, coordinate), {}),
    stations: z._default(
      z.record(
        name,
        z.strictObject({
          type: z.enum(["vor-dme", "tacan", "ndb", "dme"]),
          at: coordinate,
          name: z.optional(name),
          frequency: z.optional(name),
          partTime: z.optional(z.boolean()),
          ident: z.optional(name),
          channel: z.optional(positive),
          serviceVolume: z.optional(name),
          note: z.optional(name),
          angle: z.optional(number),
          unboxed: z.optional(z.boolean()),
          rose: z.optional(z.boolean()),
          box: z.optional(z.enum(["north", "south"])),
        }),
      ),
      {},
    ),
    airports: z._default(
      z.record(
        name,
        z.strictObject({
          at: name,
          name: z.union([name, list]),
          info: name,
          type: z.optional(z.enum(["military", "vfr"])),
          radio: z.optional(z.union([name, list])),
          angle: z.optional(number),
          atz: z.optional(z.boolean()),
          matz: z.optional(z.boolean()),
          radar: z.optional(z.boolean()),
          authorised: z.optional(z.boolean()),
          omitCode: z.optional(z.boolean()),
          stackCode: z.optional(z.boolean()),
          localizers: z.optional(z.array(number)),
          zone: z.optional(positive),
          airspaceClass: z.optional(name),
          stations: z.optional(list),
        }),
      ),
      {},
    ),
    airways: z._default(
      z.record(
        name,
        z.strictObject({
          designator: z.optional(name),
          via: list.check(z.minLength(2)),
          legs: z.optional(z.record(name, leg)),
        }),
      ),
      {},
    ),
    segments: z._default(
      z.array(z.strictObject({ via: z.tuple([name, name]), ...legFields })),
      [],
    ),
    routeLabels: z._default(
      z.strictObject({
        designator: z.optional(labelSchema),
        distance: z.optional(labelSchema),
        course: z.optional(labelSchema),
        mea: z.optional(labelSchema),
        maa: z.optional(labelSchema),
      }),
      {},
    ),
    aerodromes: z._default(
      z.array(
        z.strictObject({
          at: name,
          military: z.boolean(),
          localizers: z.optional(z.array(number)),
        }),
      ),
      [],
    ),
    references: z._default(labelSchema, []),
    bulletins: z._default(
      z.array(z.strictObject({ at: coordinate, text: name })),
      [],
    ),
    connections: z._default(z.array(z.tuple([name, name])), []),
    airspace: z.prefault(
      z.strictObject({
        shadeUncontrolled: z.optional(z.union([z.boolean(), lines])),
        areas: z._default(
          z.record(
            name,
            z.strictObject({
              type: z.enum([
                "terminal",
                "restricted",
                "training",
                "temporary",
                "militaryTraining",
                "helicopter",
                "matz",
                "controlled",
              ]),
              arcs: arcSchema,
              perimeter: z.array(coordinate).check(z.minLength(3)),
              divisions: z._default(lines, []),
              maximums: z._default(
                z.array(
                  z.strictObject({
                    edge: z.int().check(z.minimum(1)),
                    along: number.check(z.minimum(0), z.maximum(1)),
                    level: name,
                  }),
                ),
                [],
              ),
            }),
          ),
          {},
        ),
        specialUse: z._default(lines, []),
        corridors: z._default(
          z.union([
            z.literal("all"),
            z.array(z.union([name, list.check(z.minLength(2))])),
          ]),
          [],
        ),
        dangerEdges: z._default(lines, []),
        radar: z._default(lines, []),
        floors: z._default(labelSchema, []),
        ceilings: z._default(labelSchema, []),
        classification: z._default(labelSchema, []),
        dividers: z._default(lines, []),
        rings: z._default(
          z.array(
            z.strictObject({
              at: coordinate,
              radius: positive,
              type: z.optional(
                z.enum(["controlled", "terminal", "restricted"]),
              ),
            }),
          ),
          [],
        ),
        boundaries: z._default(
          z.array(
            z.strictObject({
              type: z.enum([
                "sector",
                "advisory",
                "upper",
                "control",
                "terminal",
                "controlled",
              ]),
              via: z.array(coordinate),
            }),
          ),
          [],
        ),
        shading: z._default(lines, []),
        identifiers: z._default(labelSchema, []),
        pointers: z._default(lines, []),
        leaders: z._default(
          z.array(
            z.strictObject({
              from: coordinate,
              to: coordinate,
              category: z.enum([
                "controlled",
                "training",
                "restricted",
                "reference",
              ]),
              via: z.optional(coordinate),
            }),
          ),
          [],
        ),
        sectors: z._default(labelSchema, []),
        controlled: z._default(
          z.array(
            z.strictObject({
              at: coordinate,
              name: list,
              classification: name,
              upper: z.optional(z.boolean()),
              limit: z.optional(name),
              angle: z.optional(number),
              above: z.optional(list),
            }),
          ),
          [],
        ),
        refuelling: z._default(
          z.array(
            z.strictObject({
              at: coordinate,
              text: name,
              section: z.optional(name),
            }),
          ),
          [],
        ),
        fir: z._default(
          z.array(
            z.strictObject({ via: z.array(coordinate), labels: labelSchema }),
          ),
          [],
        ),
        helicopter: z._default(
          z.array(
            z.union([
              z.array(coordinate).check(z.minLength(3)),
              z.strictObject({ center: coordinate, radius: positive }),
              z.strictObject({
                axis: z.tuple([coordinate, coordinate]),
                radius: positive,
              }),
            ]),
          ),
          [],
        ),
        helicopterLabels: z._default(
          z.array(
            z.strictObject({
              at: coordinate,
              text: name,
              angle: z.optional(number),
              classification: z.optional(name),
            }),
          ),
          [],
        ),
      }),
      {},
    ),
    terminalReferences: z._default(
      z.array(
        z.strictObject({ airport: name, name, at: coordinate, angle: number }),
      ),
      [],
    ),
    platforms: z._default(
      z.array(z.strictObject({ at: coordinate, name: z.union([name, list]) })),
      [],
    ),
    communications: z._default(
      z.array(
        z.strictObject({
          at: coordinate,
          service: name,
          channels: list,
          weather: z.optional(z.boolean()),
          serviceType: z.optional(z.enum(["information", "arrival", "sector"])),
          pointsTo: z.optional(name),
          remarks: z.optional(list),
          callSign: z.optional(list),
          angle: z.optional(number),
        }),
      ),
      [],
    ),
    notes: z._default(
      z.array(
        z.strictObject({
          at: coordinate,
          lines: list,
          beacon: z.optional(
            z.strictObject({
              frequency: name,
              ident: name,
              partTime: z.optional(z.boolean()),
            }),
          ),
          frame: z.optional(z.enum(["information", "airspace", "restriction"])),
          align: z.optional(z.enum(["left", "center"])),
          transmitters: z.optional(
            z.record(
              name,
              z.strictObject({
                name,
                altitude: positive,
                at: z.optional(coordinate),
              }),
            ),
          ),
          kind: z.optional(
            z.enum([
              "sector",
              "restricted",
              "training",
              "airport",
              "limit",
              "reference",
              "radio",
              "field-radio",
              "holding",
              "unboxed",
              "controlled",
            ]),
          ),
          angle: z.optional(number),
          size: z.optional(positive),
        }),
      ),
      [],
    ),
    margins: z._default(
      z.strictObject({
        columns: z._default(z.union([list, labelSchema]), []),
        east: z._default(list, []),
        south: z._default(list, []),
        stations: z._default(
          z.record(name, z.strictObject({ name, frequency: name })),
          {},
        ),
        north: z.optional(
          z.strictObject({
            milesPerInch: positive,
            rulers: z.array(
              z.strictObject({
                origin: coordinate,
                miles: z.int().check(z.minimum(1), z.maximum(500)),
              }),
            ),
            columns: labelSchema,
            continuations: labelSchema,
          }),
        ),
      }),
      { columns: [], east: [], south: [], stations: {} },
    ),
    deconfliction: z.optional(
      z.record(
        name,
        z.union([
          z.strictObject({
            along: number.check(z.minimum(0), z.maximum(1)),
            gap: z.optional(number),
          }),
          z.strictObject({ offset: pointSchema }),
        ]),
      ),
    ),
  });
  type Enroute = z.infer<typeof enrouteSchema>;
  type Leg = z.infer<typeof leg>;

  type Item = {
    draw: string;
    geometry: Record<string, string>;
    text?: string;
    children?: (Item | Morse)[];
  };
  type Attributes = Record<string, string | number>;
  const item = (draw: string, attrs: Attributes = {}, text?: string): Item => ({
    draw,
    geometry: Object.fromEntries(
      Object.entries(attrs).map(([k, v]) => [
        k,
        typeof v === "number" ? String(round(v)) : v,
      ]),
    ),
    ...(text !== undefined && { text }),
  });
  const transform = (at: Point, angle = 0) =>
    `translate(${pair(at)})${angle ? ` rotate(${round(angle)})` : ""}`;
  const line = (points: Point[]) => `M${points.map(pair).join(" ")}`;
  const digits = (n: number) => `${String(n).padStart(3, "0")}°`;
  const measured = (s: string, size: number) =>
    [...s].reduce((w, c) => {
      if (/[ .,':Iijl]/.test(c)) return w + size * 0.28;
      if (/[()\-ft/]/.test(c)) return w + size * 0.34;
      if (/[r°*]/.test(c)) return w + size * 0.4;
      if (/[MWmw]/.test(c)) return w + size * 0.89;
      if (/[ABCDEFGHJKLMNOPQRSTUVXYZ]/.test(c)) return w + size * 0.7;
      return w + size * 0.56;
    }, 0);

  const chart = enrouteSchema.parse(input);
  const {
    canvas: [paperWidth, paperHeight],
    frame,
    airspace,
    terrain,
  } = chart;
  const [x0, y0, scale] = chart.viewport ?? [0, 0, 1];
  const width = paperWidth / scale,
    height = paperHeight / scale;
  const [left, top, right, bottom] = frame;
  if (!(left < right && top < bottom)) {
    throw new Error("Invalid chart frame");
  }
  const project = projection(chart.projection);
  const geo = (s: string) => project(...degrees(s));
  const nodes = new Map<string, Point>();
  const register = (key: string, at: string) => {
    if (nodes.has(key)) {
      throw new Error(`Duplicate navigation point ${key}`);
    }
    nodes.set(key, geo(at));
  };
  for (const [key, f] of Object.entries(chart.fixes)) {
    register(key, typeof f === "string" ? f : f.at);
  }
  for (const [key, s] of Object.entries(chart.stations)) {
    register(key, s.at);
  }
  for (const [key, s] of Object.entries(chart.exits)) {
    register(key, s);
  }
  const resolve = (key: string) => {
    const p = nodes.get(key);
    if (p) {
      return p;
    }
    if (key.includes(" ")) {
      return geo(key);
    }
    throw new Error(`Unknown navigation point ${key}`);
  };
  const layout = new Layout(frame);
  const movable: {
    box: Box;
    options: Point[];
    avoidTracks: boolean;
    apply: (center: Point) => void;
  }[] = [];
  const displacements = [0, -2, 2, -4, 4, -6, 6, -9, 9, -12, 12, -16, 16];
  const nearby = (p: Point, reach: number) =>
    displacements
      .flatMap((x) =>
        displacements
          .filter((y) => Math.hypot(x, y) <= reach)
          .map((y) => offset(p, [x, y])),
      )
      .sort(
        (a, b) =>
          Math.hypot(a[0] - p[0], a[1] - p[1]) -
          Math.hypot(b[0] - p[0], b[1] - p[1]),
      );
  // Reserve fixed navigation symbols before placing movable text panels.
  for (const key of Object.keys(chart.fixes)) {
    layout.reserve(resolve(key), 10, 10);
  }
  const adjustments = new Map(Object.entries(chart.deconfliction ?? {}));
  function adjust(key: string, at: Point, defaultOffset: Point): Point {
    const v = adjustments.get(key);
    if (!v) {
      return offset(at, defaultOffset);
    }
    if (!("offset" in v)) {
      throw new Error(`Expected offset for ${key}`);
    }
    adjustments.delete(key);
    return offset(at, v.offset);
  }
  const definitions = new Set(["enr-fringe"]);
  const content: Item[] = [];
  function layer(id: string) {
    const children: Item[] = [];
    content.push({ ...item("group", { id }), children });
    return children;
  }
  const base = layer("geography"),
    zones = layer("airspace"),
    tracks = layer("airways"),
    marks = layer("navigation"),
    labels = layer("labels"),
    margin: Item[] = [];
  function mark(name: string, p: Point, angle = 0, scale = 1, style?: string) {
    definitions.add(name);
    marks.push(
      item("symbol", {
        href: `#${name}`,
        ...(style && { class: style }),
        transform:
          transform(p, angle) + (scale !== 1 ? ` scale(${scale})` : ""),
      }),
    );
  }
  const gridLabels = new Map<Item, Box>();
  const panels: Box[] = [];
  // Trim only the track ink under transparent annotations. The terrain and
  // airspace remain visible. Distances are measured on the unbroken route.
  function visibleTrack(
    { at, angle }: ReturnType<typeof legGeometry>,
    start: number,
    end: number,
  ) {
    const hidden: Point[] = [];
    const [x, y] = at(0);
    const [ex, ey] = at(end);
    for (const panel of panels) {
      // Ignore panels beyond the bounds of this leg, including rotation.
      const r = (panel.width + panel.height) / 2;
      const [cx, cy] = panel.center;
      if (
        cx + r < Math.min(x, ex) ||
        cx - r > Math.max(x, ex) ||
        cy + r < Math.min(y, ey) ||
        cy - r > Math.max(y, ey)
      ) {
        continue;
      }
      const a = panel.angle * rad;
      const dx = x - cx,
        dy = y - cy;
      const delta = (angle - panel.angle) * rad;
      let first = start,
        last = end;
      for (const [p, v, half] of [
        [dx * Math.cos(a) + dy * Math.sin(a), Math.cos(delta), panel.width / 2],
        [
          dy * Math.cos(a) - dx * Math.sin(a),
          Math.sin(delta),
          panel.height / 2,
        ],
      ]) {
        if (Math.abs(v) < 1e-8) {
          if (Math.abs(p) > half) last = first;
          continue;
        }
        const t = (-half - p) / v,
          u = (half - p) / v;
        first = Math.max(first, Math.min(t, u));
        last = Math.min(last, Math.max(t, u));
      }
      if (first < last) hidden.push([first, last]);
    }
    let d = "";
    for (const [first, last] of hidden.sort((a, b) => a[0] - b[0])) {
      if (first > start) d += line([at(start), at(first)]);
      start = Math.max(start, last);
    }
    if (end > start) d += line([at(start), at(end)]);
    return d;
  }
  function label(
    dest: Item[],
    p: Point,
    text: string,
    size: number,
    kind: string,
    angle = 0,
  ) {
    const glyph = item(
      "enr-label",
      { transform: transform(p, angle), "font-size": size, class: kind },
      text,
    );
    if (dest === base && kind === "grid") {
      gridLabels.set(glyph, {
        center: p,
        angle,
        width: measured(text, size),
        height: size,
      });
    }
    dest.push(glyph);
    return glyph;
  }
  const path = (dest: Item[], draw: string, d: string) => {
    if (d) {
      dest.push(item(draw, { d }));
    }
  };
  function contours(
    draw: string,
    rings: string[][],
    closed = false,
    dest = zones,
  ) {
    path(
      dest,
      draw,
      rings
        .map((points) => line(points.map(geo)) + (closed ? "Z" : ""))
        .join(""),
    );
  }
  function captions(
    entries: Enroute["airspace"]["identifiers"],
    kind: string,
    size = 7.5,
    dest = zones,
  ) {
    for (const e of entries) {
      const at = geo(e.at);
      const glyph = label(dest, at, e.text, size, kind, e.angle);
      if (kind === "grid" || dest === base) continue;
      const box = layout.reserve(
        at,
        measured(e.text, size) + 0.6,
        size * 0.84,
        e.angle,
      );
      if (kind === "fir") continue;
      movable.push({
        box,
        options: nearby(at, kind === "reference" ? 8 : 12),
        avoidTracks: true,
        apply: (center) => {
          glyph.geometry.transform = transform(center, e.angle);
        },
      });
    }
  }
  const areas = Object.entries(airspace.areas);
  if (Array.isArray(airspace.shadeUncontrolled)) {
    contours("enr-uncontrolled", airspace.shadeUncontrolled, true, base);
  } else if (airspace.shadeUncontrolled) {
    path(
      base,
      "enr-uncontrolled",
      `M${left} ${top}H${right}V${bottom}H${left}Z`,
    );
  }
  function perimeter(name: string, area: Enroute["airspace"]["areas"][string]) {
    const points = area.perimeter.map(geo);
    if (!area.arcs.length) return `${line(points)}Z`;
    return `${arcPath(name, [...points, points[0]], area.arcs)}Z`;
  }
  for (const [name, area] of areas) {
    if (
      area.type === "terminal" ||
      (area.type === "controlled" && airspace.shadeUncontrolled)
    ) {
      path(base, "enr-protected", perimeter(name, area));
    }
  }
  // Corridor width is a charted distance. The same number of miles
  // occupies a different number of drawing units on each sheet.
  const mile = Math.hypot(...chart.projection.north) / 60;
  const routePaths = [
    ...Object.values(chart.airways).map((a) => a.via),
    ...chart.segments.map((a) => a.via),
    ...chart.connections,
  ];
  const corridors =
    airspace.corridors === "all"
      ? routePaths
      : airspace.corridors.map((key) => {
          if (typeof key !== "string") return key;
          const airway = chart.airways[key];
          if (!airway) throw new Error(`Unknown corridor airway ${key}`);
          return airway.via;
        });
  const d = corridors.map((via) => line(via.map(resolve))).join("");
  if (d) {
    base.push(
      item("enr-corridor", {
        d,
        "stroke-width": round(mile * metric("corridor-nm")),
      }),
    );
  }
  contours("enroute-land", terrain.land, true, base);
  contours("enroute-lake", terrain.lakes, true, base);
  if (terrain.water && terrain.water !== true) {
    label(
      base,
      geo(terrain.water.at),
      terrain.water.name.toUpperCase(),
      16,
      "sea",
    );
  }
  for (const next of chart.adjacentCharts) {
    const p = geo(next.at);
    base.push(
      item("enr-continuation", { transform: transform(p, next.angle) }),
    );
    label(base, p, next.text, 11, "continuation", next.angle);
  }
  const { latitudes, longitudes } = chart.grid;
  const [lat0, lon0] = degrees(chart.projection.origin);
  const span =
    Math.max(width, height) /
      Math.min(
        Math.hypot(...chart.projection.north),
        Math.hypot(...chart.projection.east),
      ) +
    2;
  for (const lon of longitudes) {
    path(
      base,
      "enroute-grid",
      line([project(lat0 - span, lon), project(lat0 + span, lon)]),
    );
    for (const lat of latitudes) {
      const p = project(lat, lon);
      const east = legGeometry(p, project(lat, lon + 0.001));
      const north = legGeometry(p, project(lat + 0.001, lon));
      label(
        base,
        east.at(-11, 4.7),
        `${(lat < 0 ? "S" : "N") + Math.abs(lat)}°`,
        6.4,
        "grid",
        east.angle,
      );
      label(
        base,
        north.at(13, 4.7 * north.sign),
        (lon < 0 ? "W" : "E") + digits(Math.abs(lon)),
        6.4,
        "grid",
        north.angle,
      );
    }
  }
  for (const lat of latitudes) {
    const min = Math.min(lon0, ...longitudes) - span,
      max = Math.max(lon0, ...longitudes) + span;
    path(
      base,
      "enroute-grid",
      line(
        Array.from({ length: 101 }, (_, i) =>
          project(lat, min + ((max - min) * i) / 100),
        ),
      ),
    );
  }
  for (const v of chart.variation) {
    contours("enr-variation", [v.via]);
    captions(v.labels, "grid", 8.3);
  }
  const ticks: string[] = [];
  for (const lat of latitudes) {
    for (const lon of longitudes) {
      for (const step of [1, 2, 3, 4, 5]) {
        const h = step === 3 ? 3.5 : 2;
        const x = step / 6;
        const a = project(lat, lon + x);
        const b = project(lat + x, lon);
        const east = legGeometry(a, project(lat, lon + x + 0.001));
        const north = legGeometry(b, project(lat + x + 0.001, lon));
        ticks.push(
          line([east.at(0, -h), east.at(0, h)]),
          line([north.at(0, -h), north.at(0, h)]),
        );
      }
    }
  }
  path(base, "enr-grid-tick", ticks.join(""));
  for (const inset of chart.insets) {
    const [x, y] = geo(inset.northWest);
    const [x2, y2] = geo(inset.southEast);
    base.push(item("enr-inset", { x, y, width: x2 - x, height: y2 - y }));
  }
  for (const { at, altitude } of chart.moras) {
    const p = geo(at);
    label(
      base,
      offset(p, [5, -8]),
      String(Math.floor(Math.ceil(altitude / 100) / 10)),
      24,
      "mora",
    );
    label(
      base,
      offset(p, [18, -11]),
      String(Math.ceil(altitude / 100) % 10),
      16,
      "mora",
    );
  }
  for (const region of airspace.shading) {
    zones.push(
      item("area-40", { points: region.map((s) => pair(geo(s))).join(" ") }),
    );
  }
  for (const zone of airspace.helicopter) {
    if (Array.isArray(zone)) {
      contours("curve-195", [zone], true);
    } else if ("center" in zone) {
      const [cx, cy] = geo(zone.center);
      zones.push(item("enr-htz", { cx, cy, r: zone.radius }));
    } else {
      const start = geo(zone.axis[0]);
      const { angle, length } = legGeometry(start, geo(zone.axis[1]));
      const r = zone.radius;
      zones.push(
        item("curve-195", {
          transform: transform(start, angle),
          d: `M0 -${r} H${round(length)}a${r} ${r} 0 0 1 0 ${2 * r}H0a${r} ${r} 0 0 1 0 -${2 * r}Z`,
        }),
      );
    }
  }
  for (const entry of airspace.helicopterLabels) {
    if (!entry.classification) {
      captions([entry], "helicopter", 7.4);
      continue;
    }
    const p = geo(entry.at);
    const group: Item[] = [];
    const suffix = `(${entry.classification})`;
    const w = measured(suffix, 7.4) + 2;
    const prefix = measured(entry.text, 7.4);
    label(group, [-w / 2, 0], entry.text, 7.4, "helicopter");
    label(group, [prefix / 2, 0], suffix, 7.4, "sector");
    zones.push({
      ...item("group", { transform: transform(p, entry.angle) }),
      children: group,
    });
    layout.reserve(p, w + prefix, 7.4, entry.angle);
  }
  function controlledLimit(d: string) {
    path(zones, "enr-control-band", d);
    path(zones, "enr-control-limit", d);
  }
  for (const { at, radius: r, type } of airspace.rings) {
    const [x, y] = geo(at);
    const circle = `M${pair([x - r, y])}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`;
    if (type === "controlled") {
      controlledLimit(circle);
    } else {
      path(
        zones,
        type === "terminal" ? "enr-terminal" : "enr-restricted-fringe",
        circle,
      );
      if (type !== "terminal") path(zones, "enr-danger-limit", circle);
    }
  }
  contours("enr-danger-divider", airspace.dividers);

  contours("enr-radar", airspace.radar);

  function maximum(p: Point, level: string, angle: number) {
    const group: Item[] = [];
    label(group, [0, -3.6], "MAA", 6.9, "limit");
    label(group, [0, 3.6], level, 6.9, "limit");
    labels.push({
      ...item("group", { transform: transform(p, angle) }),
      children: group,
    });
  }
  const hatched = new Map<string, [string[], string[]]>();
  const visibleEdges = new Set<string>();
  const restrictedLimits: string[] = [];
  function hatch(style: string, coordinates: string[], closed = true) {
    const paths = hatched.get(style) ?? [[], []];
    hatched.set(style, paths);
    const pts = coordinates.map(geo);
    const red = style === "enr-restricted-fringe";
    for (let i = 0; i < pts.length - (closed ? 0 : 1); i++) {
      const a = pts[i],
        b = pts[(i + 1) % pts.length];
      const key = [pair(a), pair(b)].sort().join("/") + (red ? "red" : "green");
      if (visibleEdges.has(key)) continue;
      visibleEdges.add(key);
      if (red) restrictedLimits.push(line([a, b]));
      const rises = (b[0] - a[0]) * (b[1] - a[1]) < 0;
      const flip = rises === red;
      if (flip) {
        paths[1].push(
          line([
            [-a[0], a[1]],
            [-b[0], b[1]],
          ]),
        );
      } else {
        paths[0].push(line([a, b]));
      }
    }
  }
  for (const area of airspace.specialUse) hatch("enr-restricted-fringe", area);
  for (const side of airspace.dangerEdges) {
    hatch("enr-restricted-fringe", side, false);
  }
  for (const [name, area] of areas) {
    const style = {
      terminal: "enr-terminal",
      controlled: "enr-control-limit",
      restricted: "enr-restricted-fringe",
      training: "enr-training",
      militaryTraining: "enr-training-divider",
      temporary: "enr-temporary",
      helicopter: "curve-195",
      matz: "enr-control-limit",
    }[area.type];
    if (area.type === "training" || area.type === "temporary") {
      definitions.add("enr-training");
    }
    if (new Set(area.perimeter).size < 3) {
      throw new Error(`Invalid area perimeter on ${name}`);
    }
    if (
      area.type === "terminal" ||
      area.type === "controlled" ||
      area.type === "matz" ||
      area.type === "helicopter" ||
      area.type === "militaryTraining"
    ) {
      const d = perimeter(name, area);
      if (area.type === "controlled") {
        controlledLimit(d);
      } else {
        path(zones, style, d);
      }
      contours(style, area.divisions);
    } else {
      if (area.arcs.length) {
        const d = perimeter(name, area);
        path(zones, style, d);
        if (area.type === "restricted") path(zones, "enr-danger-limit", d);
      } else {
        hatch(style, area.perimeter);
      }
      if (area.type === "restricted") {
        contours("enr-danger-divider", area.divisions);
      } else if (area.type === "training") {
        contours("enr-training-divider", area.divisions);
      } else {
        for (const div of area.divisions) hatch(style, div, false);
      }
    }
    const points = area.perimeter.map(geo);
    for (const limit of area.maximums) {
      if (limit.edge > points.length) {
        throw new Error(`Invalid maximum altitude edge on ${name}`);
      }
      const edge = legGeometry(
        points[limit.edge - 1],
        points[limit.edge % points.length],
      );
      const p = edge.at(edge.length * limit.along);
      maximum(p, limit.level, edge.upright);
      layout.reserve(p, 23, 15, edge.upright);
    }
  }
  captions(airspace.floors, "floor", 8);
  captions(airspace.ceilings, "ceiling", 8);
  captions(airspace.classification, "controlled", 7.6);
  for (const [style, [normal, flipped]] of hatched) {
    path(zones, style, normal.join(""));
    if (flipped.length) {
      zones.push(
        item(style, { d: flipped.join(""), transform: "scale(-1 1)" }),
      );
    }
  }
  path(zones, "enr-danger-limit", restrictedLimits.join(""));
  const boundary = {
    sector: "curve-200",
    advisory: "dashed-curve-38",
    upper: "enr-upper-limit",
    control: "curve-200",
    terminal: "enr-terminal",
    controlled: "enr-control-limit",
  };
  for (const b of airspace.boundaries) {
    if (b.type === "upper") {
      contours("enr-upper-band", [b.via]);
      contours(boundary[b.type], [b.via]);
    } else if (b.type === "controlled") {
      controlledLimit(line(b.via.map(geo)));
    } else {
      contours(boundary[b.type], [b.via]);
    }
  }
  for (const fir of airspace.fir) {
    // The short ticks alternate sides at a fixed distance along the
    // boundary. Carry the phase across vertices, even through a bend.
    const spacing = metric("fir-spacing");
    let step = spacing / 2,
      side = 1;
    const ticks: string[] = [];
    const points = fir.via.map(geo);
    for (let i = 1; i < points.length; i++) {
      const a = points[i - 1],
        b = points[i];
      if (Math.hypot(a[0] - b[0], a[1] - b[1]) < 0.01) continue;
      const edge = legGeometry(a, b);
      while (step < edge.length) {
        ticks.push(
          line([
            edge.at(step),
            edge.at(step, side * edge.sign * metric("fir-tick")),
          ]),
        );
        side *= -1;
        step += spacing;
      }
      step -= edge.length;
    }
    path(zones, "enr-fir-fringe", ticks.join(""));
    contours("curve-205", [fir.via]);
    captions(fir.labels, "fir", 8);
  }
  captions(airspace.identifiers, "restricted");
  contours("curve-201", airspace.pointers);
  for (const a of airspace.leaders) {
    const start = geo(a.from),
      end = geo(a.to),
      p = a.via ? geo(a.via) : start;
    const { angle } = legGeometry(p, end);
    zones.push(
      item("enr-leader", {
        class: a.category,
        d: a.via
          ? `M${pair(start)}Q${pair(p)} ${pair(end)}`
          : line([start, end]),
      }),
      item("enr-leader-tip", {
        class: a.category,
        transform: transform(end, angle),
      }),
    );
  }
  captions(airspace.sectors, "airspace");
  for (const section of airspace.refuelling) {
    if (!section.section) {
      captions([section], "refuelling");
      continue;
    }
    const p = geo(section.at);
    const width = measured(section.text, 7.5);
    zones.push(item("enr-refuelling-section", { cx: p[0], cy: p[1] }));
    label(zones, p, section.section, 6.7, "refuelling");
    label(
      zones,
      offset(p, [width / 2 + 8, 0]),
      section.text,
      7.5,
      "refuelling",
    );
    layout.reserve(offset(p, [width / 2 + 1, 0]), width + 14, 10);
  }
  for (const c of airspace.controlled) {
    const p = geo(c.at);
    const angle = c.angle ?? 0;
    const text = `Class (${c.classification})`;
    const title = c.name.at(-1) ?? "";
    // Long, stacked sector names sit over the frame, leaving the
    // short class or area identifier centred in a gap in its top rule.
    const stacked = c.name.length > 2;
    const captionSize = stacked ? 6.15 : 7.5;
    const pitch = stacked ? 6.7 : 8;
    const separate = measured(title, captionSize) > 45;
    const cut =
      title && !separate ? measured(title, captionSize) / 2 + 1.65 : 0;
    const w = Math.max(26, measured(text, 7.6) / 2 + 5, cut + 4);
    const ink = c.upper ? "airspace" : "controlled";
    const style = c.upper ? "enr-upper" : "enr-cta";
    const group: Item[] = [
      item(`${style}-frame`, {
        d: `M-${round(cut)} -6H-${round(w)}V6H${round(w)}V-6H${round(cut)}`,
      }),
      item(`${style}-posts`, { d: `M-${w} -6V6M${w} -6V6` }),
    ];
    label(group, [0, 0], text, 7.8, ink);
    c.name.forEach((s, i) => {
      label(
        group,
        [0, (separate ? -10 : -6) - (c.name.length - 1 - i) * pitch],
        s,
        captionSize,
        ink,
      );
    });
    const details = [...(c.limit ? [c.limit] : []), ...(c.above ?? [])];
    details.forEach((s, i) => {
      label(
        group,
        [0, 12 + i * 8],
        s,
        stacked ? 5.85 : 6.65,
        i === 0 && c.limit ? ink : "controlled",
      );
    });
    zones.push({
      ...item("group", { transform: transform(p, angle) }),
      children: group,
    });
    const wMax = Math.max(
      w * 2,
      ...c.name.map((s) => measured(s, captionSize)),
      ...details.map((s) => measured(s, stacked ? 5.85 : 6.65)),
    );
    const titleHeight = (c.name.length - 1) * pitch + (separate ? 4 : 0);
    const mid = (details.length * 8 - titleHeight - 3) / 2;
    const delta: Point = [
      -mid * Math.sin(angle * rad),
      mid * Math.cos(angle * rad),
    ];
    const center = offset(p, delta);
    const box = layout.reserve(
      center,
      wMax,
      18 + titleHeight + details.length * 8,
      angle,
    );
    const frame = zones[zones.length - 1];
    movable.push({
      box,
      options: nearby(center, 6),
      avoidTracks: false,
      apply: ([x, y]) => {
        const origin: Point = [x - delta[0], y - delta[1]];
        frame.geometry.transform = transform(origin, angle);
        // Keep the gap as narrow as the line of text it protects. A full
        // rectangular cut can erase a nearby short leg on stacked CTAs.
        const protect = (y: number, width: number, height: number) => {
          panels.push({
            center: offset(origin, [
              -Math.sin(angle * rad) * y,
              Math.cos(angle * rad) * y,
            ]),
            angle,
            width: width + 2,
            height,
          });
        };
        protect(0, w * 2, 13);
        c.name.forEach((s, i) => {
          protect(
            (separate ? -10 : -6) - (c.name.length - 1 - i) * pitch,
            measured(s, captionSize),
            pitch + 1,
          );
        });
        details.forEach((s, i) => {
          protect(12 + i * 8, measured(s, stacked ? 5.85 : 6.65), 9);
        });
      },
    });
  }
  for (const platform of chart.platforms) {
    const p = geo(platform.at);
    mark("enr-platform", p);
    layout.reserve(p, 6, 6);
    const caption =
      typeof platform.name === "string" ? [platform.name] : platform.name;
    const w = Math.max(...caption.map((t) => measured(t, 6.6)));
    const key = `${caption.join(" ")}.label`;
    const center = layout.place(
      adjustments.has(key)
        ? [adjust(key, p, [0, 0])]
        : [
            offset(p, [6 + w / 2, -4]),
            offset(p, [0, -9]),
            offset(p, [0, 9]),
            offset(p, [-6 - w / 2, -4]),
          ],
      w,
      7 * caption.length,
    );
    layout.reserve(center, w, 7 * caption.length);
    caption.forEach((text, i) => {
      label(
        zones,
        offset(center, [0, 7 * (i - (caption.length - 1) / 2)]),
        text,
        6.6,
        "radio",
      );
    });
  }
  for (const ref of chart.terminalReferences) {
    const p = geo(ref.at);
    mark("enr-terminal-pointer", p, ref.angle + 90);
    const r = (ref.angle * Math.PI) / 180;
    label(
      zones,
      offset(p, [22 * Math.sin(r), -22 * Math.cos(r)]),
      ref.name,
      7,
      "station",
      ref.angle,
    );
    label(
      zones,
      offset(p, [14 * Math.sin(r), -14 * Math.cos(r)]),
      ref.airport,
      7,
      "station",
      ref.angle,
    );
  }
  const fields = [...chart.aerodromes, ...Object.values(chart.airports)];
  for (const a of fields) {
    const p = resolve(a.at);
    layout.reserve(p, 13, 13);
    for (const angle of a.localizers ?? []) {
      mark("enr-localizer", p, angle);
    }
  }
  captions(chart.references, "reference", 7.5, zones);
  for (const [kind, entries] of Object.entries(chart.routeLabels)) {
    for (const entry of entries) {
      if (kind === "maa") {
        maximum(geo(entry.at), entry.text, entry.angle ?? 0);
        layout.reserve(geo(entry.at), 23, 15, entry.angle);
        continue;
      }
      const size = metric(kind === "mea" ? "mea-size" : `${kind}-size`);
      const p = geo(entry.at),
        angle = entry.angle ?? 0;
      const half =
        measured(entry.text, size) / 2 + metric("designator-padding");
      if (kind === "designator") {
        const h = metric("shield-height") / 2;
        labels.push(
          item("enr-shield", {
            transform: transform(p, angle),
            d: `M-${half} -${h}H${half}V${h}H-${half}Z`,
          }),
          item(
            "enr-designator",
            { transform: transform(p, angle) },
            entry.text,
          ),
        );
      } else {
        label(labels, p, entry.text, size, kind, angle);
      }
      layout.reserve(p, half * 2, size, angle);
    }
  }
  const roses = Object.entries(chart.stations).filter(([, s]) => s.rose);
  const roseRadius = metric("rose-radius");
  for (const [key, s] of roses) {
    mark("enr-rose", resolve(key), s.angle, roseRadius / 17.5);
  }

  // Keep the NDB dots below any co-located facility and aerodrome.
  const stations = Object.entries(chart.stations).sort(
    ([, a], [, b]) => Number(b.type === "ndb") - Number(a.type === "ndb"),
  );
  const airportStations = new Set(
    Object.values(chart.airports).flatMap((a) => a.stations ?? []),
  );
  for (const [key, s] of stations) {
    const p = resolve(key);
    if (s.type === "tacan") {
      mark("enr-tacan", p, s.angle, metric("tacan-scale"), "tacan");
    } else {
      mark(`enr-${s.type}`, p, s.angle);
    }
    const radius = s.rose ? metric("rose-radius") : 6;
    layout.reserve(p, radius * 2, radius * 2);
    if (!s.name || airportStations.has(key)) {
      continue;
    }
    if (!s.frequency) throw new Error(`Missing station frequency for ${key}`);
    const dme = s.type === "dme" && s.channel;
    const frequency = dme ? `(${s.frequency})` : s.frequency;
    const text = `${s.partTime && !dme ? "*" : ""}${frequency} ${s.ident ?? key}`;
    const w = Math.max(
      58,
      measured(text, 10.1) + 14,
      measured(s.name, 7.3) + 7,
    );
    const box = adjust(`${key}.box`, p, [
      0,
      (s.box === "south" ? 1 : -1) * (radius + 26),
    ]);
    const angle = s.angle ?? 0;
    if (s.unboxed && (s.type === "ndb" || s.type === "vor-dme")) {
      const beacon: Item[] = [];
      const vor = s.type === "vor-dme";
      const style = vor ? "unboxed" : "field-radio";
      label(beacon, [0, -4], s.name, 7.3, style);
      if (vor) {
        label(beacon, [-measured(text, 7.6) / 2 - 3, 3], "D", 6.1, style);
      }
      label(beacon, [0, 4], text, 7.6, style);
      labels.push({
        ...item("group", { transform: transform(box, angle), class: "field" }),
        children: [
          ...beacon,
          { morse: s.ident ?? key, at: [-16, 9], size: [32, 1.15] },
        ],
      });
      layout.reserve(box, Math.max(34, measured(s.name, 7.1)), 20, angle);
      continue;
    }
    const beacon = s.type === "ndb";
    const kind = beacon ? "field-radio" : s.unboxed ? "unboxed" : "frequency";
    if (!s.unboxed) {
      const { at, length } = legGeometry(p, box);
      const dir = Math.atan2(box[1] - p[1], box[0] - p[0]) - angle * rad;
      const horizontal =
        Math.abs(Math.cos(dir)) * 11 > (Math.abs(Math.sin(dir)) * w) / 2;
      const inset = horizontal
        ? w / 2 / Math.abs(Math.cos(dir))
        : 11 / Math.abs(Math.sin(dir));
      const contact = length - inset;
      if (contact > radius + 3) {
        const [x, y] = at(contact);
        const tangent = (horizontal ? 90 : 0) + angle;
        const dx = 1.32 * Math.cos(tangent * rad);
        const dy = 1.32 * Math.sin(tangent * rad);
        marks.push(
          item(beacon ? "enr-ndb-leader" : "area-3", {
            points: [
              pair(at(radius)),
              pair([x - dx, y - dy]),
              pair([x + dx, y + dy]),
            ].join(" "),
          }),
        );
      }
    }
    const card: Item[] = [];
    if (!s.unboxed) {
      const edge = round(w / 2);
      const inner = round(edge - 1.8);
      const cut = round(Math.min(inner, measured(s.name, 7.5) / 2 + 1));
      card.push(
        item("enr-station-frame", {
          d: `M-${cut} -11H-${inner}q-1.8 0 -1.8 1.8V9.2q0 1.8 1.8 1.8H${inner}q1.8 0 1.8 -1.8V-9.2q0 -1.8 -1.8 -1.8H${cut}`,
        }),
        item("enr-bevel", { d: `M-${inner} 11H${inner}q1.8 0 1.8 -1.8V-8.5` }),
      );
      const panel = { center: box, width: w, height: 26, angle };
      panels.push(panel);
      for (const [grid, box] of gridLabels) {
        if (!overlaps(panel, box)) continue;
        base.splice(base.indexOf(grid), 1);
        gridLabels.delete(grid);
      }
    }
    if (dme) {
      label(
        card,
        [0, -19],
        `${s.partTime ? "*" : ""}DME-${s.channel}`,
        7.35,
        "station-name",
      );
    }
    if (s.note) {
      const center: Point = [-w / 2 + 3, dme ? -19 : -13];
      card.push(item("enr-bullet", { cx: center[0], cy: center[1] }));
      label(card, center, s.note, 7, "number");
    }
    label(
      card,
      [0, -11],
      s.name,
      7.5,
      beacon ? "radio" : s.unboxed ? "unboxed" : "station-name",
    );
    label(card, [4, 0], text, 10.1, kind);
    if (s.type === "vor-dme" || dme) {
      label(card, [-w / 2 + 5, -2], "D", 6.6, kind);
    }
    if (s.serviceVolume) {
      label(card, [-w / 2 + 5, 4], `(${s.serviceVolume})`, 6, kind);
    }

    if (dme) {
      const header = {
        center: offset(box, [
          19 * Math.sin(angle * rad),
          -19 * Math.cos(angle * rad),
        ]),
        width: w,
        height: 10,
        angle,
      };
      panels.push(header);
      layout.reserve(header.center, w, 10, angle);
    }
    layout.reserve(box, w, 27, angle);
    const code = {
      morse: s.ident ?? key,
      at: [-18, 7] as Point,
      size: [37, 1.4] as Point,
    };
    marks.push({
      ...item("group", {
        transform: transform(box, angle),
        ...(beacon && { class: "field ndb" }),
      }),
      children: [...card, code],
    });
  }
  for (const a of fields) {
    const vfr = "type" in a && a.type === "vfr";
    mark(
      "authorised" in a && a.authorised === false
        ? "enr-aerodrome"
        : "enr-authorised",
      resolve(a.at),
      "angle" in a ? a.angle : 0,
      metric("field-scale"),
      vfr ? "aerodrome vfr" : "aerodrome",
    );
  }
  for (const [key, a] of Object.entries(chart.airports)) {
    const p = resolve(a.at);
    if (a.zone && a.airspaceClass) {
      const center = adjust(`${key}.class`, p, [0, -a.zone]);
      label(zones, center, `(${a.airspaceClass})`, 7.5, "airport", a.angle);
      layout.reserve(center, 11, 7, a.angle);
    }
    if (a.zone) {
      zones.push(item("circle-93", { cx: p[0], cy: p[1], r: a.zone }));
    }
    if (a.atz) {
      mark("enr-atz", p);
      label(labels, offset(p, [25, -13]), "ATZ", 8, "airport", a.angle);
    }
    if (a.radar) {
      const center = adjust(`${key}.radar`, p, [11, -11]);
      labels.push(item("enr-bullet", { cx: center[0], cy: center[1] }));
      label(labels, center, "R", 7, "number", a.angle);
      layout.reserve(center, 10, 10);
    }
    if (a.matz) mark("enr-matz", p, a.localizers?.[0] ?? 0);
    const radio = typeof a.radio === "string" ? [a.radio] : (a.radio ?? []);
    const names = typeof a.name === "string" ? [a.name] : a.name;
    const lines = [
      ...radio,
      ...names,
      ...(a.omitCode
        ? [a.info]
        : a.stackCode
          ? [key, a.info]
          : [`${key} ${a.info}`]),
    ];
    const fieldLines = lines.length;
    const beacons = new Map<number, string>();
    const beaconNames = new Set<number>();
    for (const id of a.stations ?? []) {
      const s = chart.stations[id];
      if (!s) {
        throw new Error(`Missing airport station ${id}`);
      }
      if (!s.frequency) throw new Error(`Missing frequency for ${id}`);
      if (s.name) {
        if (s.type === "ndb") beaconNames.add(lines.length);
        lines.push(s.name);
      }
      if (s.channel) {
        lines.push(
          `${s.partTime ? "*" : ""}${s.type === "tacan" ? "TAC" : "DME"}-${s.channel} ${s.ident ?? id}`,
          `(${s.frequency})`,
        );
      } else {
        beacons.set(lines.length, s.ident ?? id);
        lines.push(`${s.partTime ? "*" : ""}${s.frequency} ${s.ident ?? id}`);
      }
    }
    const center = adjust(`${key}.label`, p, [0, -30]);
    layout.reserve(
      center,
      Math.max(...lines.map((s) => measured(s, 7.45))),
      lines.length * 7.9 + beacons.size * 3,
      a.angle,
    );
    const group: Item[] = [];
    const codes: Morse[] = [];
    let y = -(lines.length - 1) * 3.95 - beacons.size * 1.5;
    lines.forEach((s, i) => {
      const ident = beacons.get(i);
      const kind =
        ident || beaconNames.has(i) || (a.type === "vfr" && i < fieldLines)
          ? "field-radio"
          : i >= fieldLines
            ? "unboxed"
            : "airport";
      const size = i < radio.length ? 6.95 : 7.45;
      label(group, [0, y], s, size, kind);
      // Interrupt only the part under each printed line. The gaps beside
      // short identifiers still carry the track into the station.
      const angle = a.angle ?? 0;
      panels.push({
        center: offset(center, [
          -y * Math.sin(angle * rad),
          y * Math.cos(angle * rad),
        ]),
        angle,
        width: measured(s, size) + 1,
        height: 7.95,
      });
      if (ident) {
        codes.push({ morse: ident, at: [-16, y + 4.8], size: [32, 1.15] });
        y += 3;
      }
      y += 7.9;
    });
    labels.push({
      ...item("group", {
        transform: transform(center, a.angle),
        class: "field",
      }),
      children: [...group, ...codes],
    });
  }
  function panel(anchor: Point, lines: string[], radio: boolean) {
    const h = lines.length * 8 + 5,
      w = Math.max(...lines.map((s) => measured(s, 7))) + 7;
    const [x, y] = anchor;
    const visible = x >= left && x <= right && y >= top && y <= bottom;
    const options: Point[] = [
      [0, 0],
      [0, h / 2],
      [0, -h / 2],
      [w / 3, 0],
      [-w / 3, 0],
      [0, h],
      [0, -h],
    ];
    const p = layout.place(
      visible
        ? options.map(
            ([dx, dy]): Point => [
              Math.max(left + w / 2, Math.min(right - w / 2, x + dx)),
              Math.max(top + h / 2, Math.min(bottom - h / 2, y + dy)),
            ],
          )
        : [anchor],
      w,
      h,
    );
    marks.push(
      item(radio ? "enr-comm-box" : "enr-station-box", {
        x: p[0] - w / 2,
        y: p[1] - h / 2,
        width: w,
        height: h,
      }),
    );
    lines.forEach((s, i) => {
      label(
        marks,
        offset(p, [0, (i - (lines.length - 1) / 2) * 8]),
        s,
        6.8,
        radio ? "radio" : "note",
      );
    });
  }
  for (const c of chart.communications) {
    if (c.weather) {
      const p = geo(c.at);
      const size = c.channels.length === 1 ? 10.6 : 8.7;
      const r = round(8 + (c.channels.length - 1) * 4.65);
      const w = round(
        Math.max(24.5, ...c.channels.map((t) => measured(t, size) / 2 + 6)),
      );
      const angle = c.angle ?? 0;
      const group = [
        item("enr-weather", {
          d: `M-7 -${r}H-${round(w - r)}a${r} ${r} 0 0 0 0 ${2 * r}H${round(w - r)}a${r} ${r} 0 0 0 0 -${2 * r}H7`,
        }),
      ];
      const heading = c.service.split(/ (?=\()/);
      heading.forEach((value, i) => {
        label(
          group,
          [0, -r - 7.35 * (heading.length - i)],
          value,
          7.6,
          "weather",
        );
      });
      label(group, [0, -r], "WX", 7, "weather");
      c.channels.forEach((value, i) => {
        label(
          group,
          [0, (i - (c.channels.length - 1) / 2) * 9.3],
          value,
          size,
          "weather",
        );
      });
      marks.push({
        ...item("group", { transform: transform(p, angle) }),
        children: group,
      });
      const ascent = heading.length * 7.35 + 4;
      layout.reserve(
        offset(p, [0, -ascent / 2]),
        Math.max(w * 2, ...heading.map((value) => measured(value, 7.6))),
        2 * r + ascent,
        angle,
      );
    } else {
      if (c.remarks || c.pointsTo || c.serviceType) {
        const p = geo(c.at);
        const lines = [
          c.service,
          ...(c.serviceType && c.serviceType !== "sector"
            ? [c.serviceType.toUpperCase()]
            : []),
          ...c.channels,
        ];
        const w = Math.max(21, ...lines.map((s) => measured(s, 7) / 2 + 4));
        const h = lines.length * 4 + 2;
        panels.push({
          center: p,
          width: w * 2,
          height: h * 2,
          angle: c.angle ?? 0,
        });
        const group = [
          item("enr-comm", { d: `M-${w} -${h}h${2 * w}v${2 * h}h-${2 * w}Z` }),
        ];
        lines.forEach((s, i) => {
          label(group, [0, 6 - h + i * 8], s, 6.9, "note");
        });
        if (c.pointsTo) {
          const target = resolve(c.pointsTo);
          const { at, length, angle } = legGeometry(p, target);
          const a = (angle - (c.angle ?? 0)) * rad;
          const edge = Math.min(
            w / Math.abs(Math.cos(a)),
            h / Math.abs(Math.sin(a)),
          );
          const tip =
            length -
            (chart.stations[c.pointsTo]?.rose ? metric("rose-radius") : 7);
          if (tip > edge + 1) {
            marks.push(
              item("enr-leader", { d: line([at(edge), at(tip)]) }),
              item("enr-leader-tip", { transform: transform(at(tip), angle) }),
            );
          }
        }
        const remarkCount = c.remarks?.length ?? 0;
        const remarks = [...(c.remarks ?? []), ...(c.callSign ?? [])];
        remarks.forEach((s, i) => {
          label(
            group,
            [0, h + 5.4 + i * 7.6],
            s,
            6.75,
            i >= remarkCount ? "note" : "remark",
          );
        });
        marks.push({
          ...item("group", { transform: transform(p, c.angle) }),
          children: group,
        });
        const extra = remarks.length * 7.6;
        layout.reserve(
          offset(p, [
            (-Math.sin((c.angle ?? 0) * rad) * extra) / 2,
            (Math.cos((c.angle ?? 0) * rad) * extra) / 2,
          ]),
          Math.max(w * 2, ...remarks.map((s) => measured(s, 6.75))),
          h * 2 + extra,
          c.angle,
        );
      } else {
        panel(geo(c.at), [c.service, ...c.channels], true);
      }
    }
  }
  for (const note of chart.notes) {
    if (!note.kind && !note.beacon) {
      panel(geo(note.at), note.lines, false);
      continue;
    }
    const p = geo(note.at);
    const group: Item[] = [];
    const size = note.size ?? 7.15;
    const rows = Object.entries(note.transmitters ?? {});
    const widths = note.lines.map((s) => measured(s, size));
    const half =
      Math.max(
        0,
        ...widths,
        ...rows.map(
          ([, row]) => measured(`${row.name + row.altitude}'`, size) + 32,
        ),
      ) / 2;
    const inset = note.frame ? 4 : 0;
    const width = (half + inset) * 2;
    const pitch = size + 1;
    const height =
      note.lines.length * pitch +
      rows.length * (pitch + 2) +
      (note.beacon ? pitch : 0) +
      inset * 2;
    if (note.frame) {
      const w = round(width / 2),
        h = round(height / 2);
      path(group, `enr-${note.frame}-frame`, `M-${w} -${h}H${w}V${h}H-${w}Z`);
    }
    let baseline = -height / 2 + inset + pitch / 2;
    note.lines.forEach((s, i) => {
      label(
        group,
        [note.align === "left" ? -half + widths[i] / 2 : 0, baseline],
        s,
        size,
        note.kind ?? "reference",
      );
      baseline += pitch;
    });
    for (const [letter, site] of rows) {
      baseline += 2;
      if (site.at) {
        const q = geo(site.at);
        marks.push(item("enr-transmitter", { cx: q[0], cy: q[1] }));
        label(marks, q, letter, 6.6, "number", note.angle);
        layout.reserve(q, 9, 9, note.angle);
      }
      const x = -half + 9,
        y = baseline;
      const span = measured(site.name, size),
        altitude = `${site.altitude}'`,
        right = half - measured(altitude, size);
      group.push(item("enr-transmitter", { cx: x - 5, cy: y }));
      label(group, [x - 5, y], letter, 6.6, "number");
      label(group, [x + span / 2, y], site.name, size, "restricted");
      path(
        group,
        "enr-index-rule",
        line([
          [x + span + 3, y + 1],
          [right - 3, y + 1],
        ]),
      );
      label(group, [(right + half) / 2, y], altitude, size, "restricted");
      baseline += pitch;
    }
    if (note.beacon) {
      const { frequency, ident, partTime } = note.beacon;
      const text = `${partTime ? "*" : ""}${frequency} ${ident}`;
      const y = (note.lines.length * (size + 1)) / 2;
      label(group, [0, y], text, size, "field-radio");
      const w = Math.max(measured(text, size), size * 4);
      labels.push({
        ...item("group", {
          transform: transform(p, note.angle),
          class: "field",
        }),
        children: [
          ...group,
          {
            morse: ident,
            at: [-w / 2, y + size * 0.7],
            size: [w, size * 0.16],
          },
        ],
      });
      layout.reserve(
        p,
        Math.max(w, ...note.lines.map((s) => measured(s, size))),
        (note.lines.length + 1) * (size + 1) + 4,
        note.angle,
      );
      continue;
    }
    const block = item("group", { transform: transform(p, note.angle) });
    block.children = group;
    labels.push(block);
    const box = layout.reserve(p, width, height, note.angle);
    if (
      note.kind === "limit" ||
      note.kind === "airport" ||
      note.kind === "training" ||
      note.kind === "restricted"
    ) {
      movable.push({
        box,
        options: nearby(p, 13),
        avoidTracks: true,
        apply: (center) => {
          block.geometry.transform = transform(center, note.angle);
        },
      });
    }
  }
  // Use one size for each mark even when several legs share the endpoint.
  // Leave enough room on the shortest leg for its terminating bars.
  const smallFixes = new Set<string>();
  for (const via of routePaths) {
    for (let i = 1; i < via.length; i++) {
      const u = via[i - 1],
        v = via[i];
      if (!chart.fixes[u] || !chart.fixes[v]) continue;
      const [x, y] = resolve(u),
        [x2, y2] = resolve(v);
      if (Math.hypot(x2 - x, y2 - y) < metric("tight-fix-spacing")) {
        smallFixes.add(u);
        smallFixes.add(v);
      }
    }
  }
  for (const [key, f] of Object.entries(chart.fixes)) {
    const p = resolve(key);

    const compulsory = typeof f !== "string" && f.reporting === "compulsory";
    const rnav = typeof f !== "string" && f.type === "rnav";
    if (typeof f !== "string" && f.flyOver) {
      marks.push(item("enr-flyover", { cx: p[0], cy: p[1] }));
    }
    const overBeacon = stations.some(([id]) => {
      const q = resolve(id);
      return Math.hypot(q[0] - p[0], q[1] - p[1]) < 2;
    });
    mark(
      (rnav ? "sym-wp" : "sym-fix") + (compulsory ? "-c" : ""),
      p,
      0,
      (rnav ? 0.69 : 0.77) *
        (overBeacon
          ? 0.68
          : smallFixes.has(key)
            ? metric("tight-fix-scale")
            : 1),
    );
  }

  const badge = (p: Point, text: string) => {
    labels.push(item("enr-bullet", { cx: p[0], cy: p[1] }));
    label(labels, p, text, 7, "number");
    layout.reserve(p, 10, 10);
  };
  for (const note of chart.bulletins) badge(geo(note.at), note.text);
  for (const h of chart.holds) {
    const p = resolve(h.fix);
    const { at, angle, sign, upright, length } = legGeometry(
      p,
      resolve(h.toward),
    );
    const r = metric("hold-radius");
    const l = metric("hold-length") / 2;
    const along =
      h.position === "between"
        ? length / 2
        : h.position === "before"
          ? r - l
          : h.position === "after"
            ? l - r
            : 0;
    const side = h.side === "right" ? 1 : -1;
    const center = at(along, side * sign * r);
    const group: Item[] = [];
    const flow = h.outbound === "away" ? -1 : 1;
    const run = l - r;
    group.push(
      item("enr-hold", { d: `M0 -${r} H-${run}a${r} ${r} 0 0 0 0 ${2 * r}H0` }),
      item("enr-hold", { d: `M0 -${r} H${run}a${r} ${r} 0 0 1 0 ${2 * r}H3` }),
      item("enr-hold-tip", { transform: `translate(0,${r})` }),
    );
    zones.push({
      ...item("group", {
        transform: `${transform(center, angle)} scale(${flow} ${side})`,
      }),
      children: group,
    });
    layout.reserve(at(along, side * sign * r * 2), 2 * (l - r), 3, angle);
    for (const end of [-1, 1]) {
      layout.reserve(
        at(along + end * (l - 2), side * sign * r),
        4,
        r * 1.65,
        angle,
      );
    }
    if (h.dme) {
      const offset = side * sign * (h.dmeInside ? r : 2 * r + 5);
      const text = `D${h.dme.join("/")}`;
      label(
        labels,
        at(along, offset),
        text,
        h.dmeInside ? 6.6 : 7.5,
        "holding",
        upright,
      );
      layout.reserve(at(along, offset), measured(text, 7.5), 8, upright);
    }
    if (h.note) {
      const note = at(along + l + 5, side * sign * r);
      badge(adjust(`hold.${h.fix}.note`, note, [0, 0]), h.note);
    }
  }
  const edges = new Map<string, () => string>();
  const legs: {
    key: string;
    route: string;
    leg: Leg;
    from: string;
    to: string;
    geometry: ReturnType<typeof legGeometry>;
    start: number;
    end: number;
  }[] = [];
  // A named waypoint can be printed over a navaid. Keep the terminating
  // crossbar outside the entire symbol, including the outer NDB dots.
  const clearances = new Map<string, number>();
  for (const [key, station] of stations) {
    const gap = station.rose
      ? metric("rose-radius")
      : station.type === "ndb"
        ? metric("beacon-gap")
        : 6;
    clearances.set(key, gap);
    const [x, y] = resolve(key);
    for (const fix of Object.keys(chart.fixes)) {
      const [fx, fy] = resolve(fix);
      if (Math.hypot(fx - x, fy - y) < 2) {
        clearances.set(fix, Math.max(gap, clearances.get(fix) ?? 0));
      }
    }
  }
  function connect(u: string, v: string, bars?: Leg["endBar"]) {
    const key = [u, v].sort().join("/");
    const geometry = legGeometry(resolve(u), resolve(v));
    const { at, length, angle } = geometry;
    const space = (id: string, side: "start" | "end") => {
      if (clearances.has(id)) return clearances.get(id) ?? 0;
      if (!chart.fixes[id]) return 0;
      // Do not push both end bars into the points of adjacent stars.
      const min =
        typeof chart.fixes[id] !== "string" && chart.fixes[id].type === "rnav"
          ? 6.2
          : 4.5;
      const fix = chart.fixes[id];
      const radius =
        typeof fix !== "string" && fix.flyOver
          ? 6.3
          : min * (smallFixes.has(id) ? metric("tight-fix-scale") : 1);
      const clearance =
        bars === "both" || bars === side
          ? metric("fix-gap")
          : radius + metric("tip-gap");
      return Math.max(radius, Math.min(clearance, length * 0.4));
    };
    const start = space(u, "start");
    const end = length - space(v, "end");
    // Closely spaced symbols can obscure an entire leg. Keep its topology
    // and labels without drawing a reversed line through both symbols.
    if (end <= start) {
      return { geometry, start: 0, end: 0 };
    }
    if (!edges.has(key)) {
      edges.set(key, () => visibleTrack(geometry, start, end));
      layout.track(at(length / 2), length, angle);
    }
    return { geometry, start, end };
  }
  for (const [route, airway] of Object.entries(chart.airways)) {
    const unused = new Set(Object.keys(airway.legs ?? {}));
    airway.via.slice(1).forEach((v, i) => {
      const u = airway.via[i],
        id = `${u}-${v}`;
      const leg = airway.legs?.[id] ?? {};
      unused.delete(id);
      legs.push({
        key: `${route}.${id}`,
        route: airway.designator ?? route,
        from: u,
        to: v,
        leg,
        ...connect(u, v, leg.endBar),
      });
    });
    if (unused.size) {
      throw new Error(`Unknown legs on ${route}: ${[...unused]}`);
    }
  }
  for (const {
    via: [a, b],
    ...leg
  } of chart.segments) {
    legs.push({
      key: `${a}-${b}`,
      route: "",
      from: a,
      to: b,
      leg,
      ...connect(a, b, leg.endBar),
    });
  }
  for (const [a, b] of chart.connections) {
    connect(a, b);
  }
  // Clip after deconfliction. Until then keep each leg continuous for
  // distance, course and shield positioning, including shared routes.
  const routeIndex = tracks.length;
  for (const { leg, geometry } of legs) {
    if (leg.bulletin) {
      badge(
        geometry.at(geometry.length * leg.bulletin.along),
        leg.bulletin.text,
      );
    }
  }
  const gap = metric("label-gap"),
    shieldHeight = metric("shield-height");
  function routeShield(
    dest: Item[],
    center: Point,
    route: string,
    dir: NonNullable<Leg["designator"]>,
    angle: number,
    upright: number,
    half: number,
  ) {
    const h = shieldHeight / 2;
    const head = metric("shield-head");
    const d =
      dir === "both"
        ? `M-${half} -${h}H${half}V${h}H-${half}Z`
        : `M-${half} -${h}H${half - 2}l-1 -${h / 2} ${head} ${1.5 * h} -${head} ${1.5 * h} 1 -${h / 2}H-${half}Z`;
    dest.push(
      item("enr-shield", {
        transform: transform(center, angle + (dir === "reverse" ? 180 : 0)),
        d,
      }),
    );
    dest.push(
      item(
        "enr-designator",
        {
          transform: transform(center, upright),
          "font-size": metric("designator-size"),
        },
        route,
      ),
    );
    return [dest[dest.length - 2], dest[dest.length - 1]];
  }
  // An enlargement describes the same leg as the line on the map. Only
  // its box and the printed reference key are independent of that leg.
  function enlargement(
    key: string,
    route: string,
    leg: Leg,
    from: string,
    to: string,
  ) {
    const detail = leg.detail;
    if (!detail) return;
    if (!route || !leg.designator) {
      throw new Error(`Missing route designator in detail on ${key}`);
    }
    const group: Item[] = [];
    const p = geo(detail.at),
      angle = detail.angle ?? 0;
    const rose = chart.stations[to]?.rose;
    const w = rose || detail.shared ? 56 : 48;
    const h = detail.minimum || rose ? 20 : 16;
    group.push(
      item("enr-station-box", { x: -w, y: -h, width: 2 * w, height: 2 * h }),
    );
    group.push(item("enr-bullet", { cx: 7 - w, cy: 6 - h }));
    label(group, [7 - w, 6 - h], detail.key, 6.8, "number");
    const a = 11 - w,
      b = w - (rose ? 21 : 13);
    const start = a + 6,
      end = b - (rose ? 15 : 6),
      center = (start + end) / 2;
    path(
      group,
      "enroute-track",
      line([
        [start, 0],
        [end, 0],
      ]),
    );
    for (const [id, x] of [
      [from, a],
      [to, b],
    ] as const) {
      const station = chart.stations[id];
      const fix = chart.fixes[id];
      if (station?.rose) {
        group.push(
          item("symbol", {
            href: "#enr-rose",
            transform: `${transform([x, 0])} scale(.8)`,
          }),
        );
      }
      const mark = station
        ? `enr-${station.type}`
        : (typeof fix !== "string" && fix.type === "rnav"
            ? "sym-wp"
            : "sym-fix") +
          (typeof fix !== "string" && fix.reporting === "compulsory"
            ? "-c"
            : "");
      group.push(
        item("symbol", {
          href: `#${mark}`,
          transform: transform([x, 0]) + (station ? "" : " scale(.69)"),
        }),
      );
      const y = station?.rose
        ? 16
        : id === from
          ? 9
          : leg.designator === "forward"
            ? -10
            : 9;
      label(group, [x, y], station ? `'${id}'` : id, 6.65, "fix");
    }
    const names = [
      { route, mea: leg.mea },
      ...(detail.shared ? [detail.shared] : []),
    ];
    const widths = names.map((t) =>
      round(
        measured(t.route, metric("designator-size")) / 2 +
          metric("designator-padding"),
      ),
    );
    let x =
      center - widths.reduce((sum, w) => sum + w, 0) - (names.length - 1) * 0.5;
    for (const [index, name] of names.entries()) {
      const half = widths[index];
      x += half;
      routeShield(group, [x, 0], name.route, leg.designator, 0, 0, half);
      if (name.mea) label(group, [x, 8.4], name.mea, 6.7, "sector");
      x += half + 1;
    }
    if (detail.minimum) {
      label(group, [center, 15], detail.minimum, 6.4, "sector");
    }
    if (leg.distance) {
      label(group, [center, -9], String(leg.distance), 7.4, "distance");
    }
    if (leg.courseAtStart !== undefined) {
      label(group, [start + 8, -7.8], digits(leg.courseAtStart), 7.4, "course");
    }
    if (leg.courseAtEnd !== undefined) {
      label(group, [end - 9, -7.8], digits(leg.courseAtEnd), 7.4, "course");
    }
    if (leg.levels) {
      const backwards = leg.levelsToward === "start";
      const top =
        leg.courseAtEnd !== undefined && leg.courseAtStart !== undefined;
      const at: Point = top
        ? [center - 7, -11]
        : [backwards ? center - 13 : center + 17, detail.shared ? 15.6 : 10];
      group.push(
        item("enr-level-arrow", {
          transform: transform(at, backwards ? 180 : 0),
        }),
      );
      label(
        group,
        offset(at, [backwards ? 2 : -2, 0]),
        leg.levels === "even" ? "E" : "O",
        6.8,
        "levels",
      );
    }
    for (const edge of [start, end]) {
      if (
        leg.endBar === "both" ||
        leg.endBar === (edge === start ? "start" : "end")
      ) {
        group.push(
          item("enroute-termination", { transform: transform([edge, 0]) }),
        );
      }
    }
    labels.push({
      ...item("group", { transform: transform(p, angle) }),
      children: group,
    });
    const height = 2 * h + (rose ? 7 : 0);
    layout.reserve(p, w * 2, height, angle);
    panels.push({ center: p, width: w * 2, height, angle });
  }
  const deltas = [0, -0.06, 0.06, -0.12, 0.12, -0.18, 0.18, -0.24, 0.24];
  for (const {
    key,
    route,
    leg,
    from,
    to,
    geometry: { at, angle, length, upright, sign },
    start,
    end,
  } of legs) {
    if (leg.endBar && end > start) {
      const ends =
        leg.endBar === "both"
          ? end - start < 1.6
            ? [(start + end) / 2]
            : [start, end]
          : [leg.endBar === "start" ? start : end];
      for (const x of ends) {
        tracks.push(
          item("enroute-termination", { transform: transform(at(x), angle) }),
        );
      }
    }
    // A one-way leg may have an arrow at its end without a route badge.
    if (leg.direction && end - start >= 7) {
      for (const forward of [true, false]) {
        if (leg.direction === (forward ? "reverse" : "forward")) continue;
        const tip = at(forward ? end - 1 : start + 1);
        tracks.push(
          item("enr-leader-tip", {
            transform: `${transform(tip, angle + (forward ? 0 : 180))} scale(1.3)`,
          }),
        );
      }
    }
    if (leg.detail) {
      enlargement(key, route, leg, from, to);
      continue;
    }
    const dir = leg.designator;
    const totalToward =
      leg.totalToward ??
      (dir === "forward" ? "end" : dir === "reverse" ? "start" : "both");
    if (leg.noteAt && !leg.note) {
      throw new Error(`Missing route note on ${key}`);
    }
    if (leg.levelsToward && !leg.levels) {
      throw new Error(`Missing flight level rule on ${key}`);
    }
    const setting = adjustments.get(key);
    if (setting && !("along" in setting)) {
      throw new Error(`Expected along for ${key}`);
    }
    if (setting) {
      if (setting.gap !== undefined) {
        throw new Error(`A route designator must follow the track on ${key}`);
      }
      adjustments.delete(key);
    }
    const half = round(
      measured(route, metric("designator-size")) / 2 +
        metric("designator-padding"),
    );
    let middle = length * (setting?.along ?? 0.5);
    const candidates = (d: number, margin: number, side = 0) =>
      end - start < margin * 2
        ? [at((start + end) / 2, side)]
        : deltas.map((change) =>
            at(
              Math.min(
                end - margin,
                Math.max(start + margin, d + length * change),
              ),
              side,
            ),
          );
    if (dir) {
      const center = layout.place(
        setting ? [at(middle)] : candidates(middle, half + 5),
        half * 2 + 8,
        shieldHeight + 2,
        angle,
        false,
        true,
      );
      middle = Math.hypot(center[0] - at(0)[0], center[1] - at(0)[1]);
      const [shield, title] = routeShield(
        labels,
        center,
        route,
        dir,
        angle,
        upright,
        half,
      );
      const box = layout.reserve(
        center,
        half * 2 + (dir === "both" ? 0 : 5),
        shieldHeight,
        angle,
      );
      if (!leg.note) {
        const alternatives = (
          setting ? displacements.slice(0, 5) : displacements
        )
          .filter(
            (t) =>
              middle + t >= start + half + 1 && middle + t <= end - half - 1,
          )
          .map((t) => at(middle + t));
        movable.push({
          box,
          options: alternatives,
          avoidTracks: false,
          apply: (center) => {
            shield.geometry.transform = transform(
              center,
              angle + (dir === "reverse" ? 180 : 0),
            );
            title.geometry.transform = transform(center, upright);
          },
        });
      }
    }
    // A numbered suffix belongs to its designator. On intermediate legs the
    // same reference can be printed on the centreline without a shield.
    if (leg.note) {
      const ahead = leg.noteAt ? leg.noteAt === "end" : dir === "reverse";
      const head =
        (ahead && dir === "forward") || (!ahead && dir === "reverse")
          ? metric("shield-head") - 2
          : 0;
      const w = round(Math.max(7.2, measured(leg.note, 7.3) + 2.4));
      const note = at(
        middle + (dir ? (ahead ? 1 : -1) * (half + w / 2 + head) : 0),
      );
      labels.push(
        item("enr-route-note", {
          x: note[0] - w / 2,
          y: note[1] - shieldHeight / 2,
          width: w,
          height: shieldHeight,
          transform: `rotate(${round(upright)} ${pair(note)})`,
        }),
      );
      label(labels, note, leg.note, 7.3, "reference", upright);
      layout.reserve(note, w + 1, shieldHeight, upright);
    }
    function annotation(
      text: string,
      size: number,
      kind: string,
      side: number,
      along?: number,
      endpoint?: "courseAtStart" | "courseAtEnd",
    ) {
      const w =
        kind === "limit"
          ? 23
          : kind === "levels"
            ? 13
            : measured(text, size) + 1;
      const d = along ?? middle;
      const options = candidates(d, w / 2 + 1, side);
      if (kind === "course" && dir) {
        const center = at(middle);
        const separation = half + w / 2 + 2;
        const clear = options.filter(
          (p) => Math.hypot(p[0] - center[0], p[1] - center[1]) >= separation,
        );
        options.splice(0, options.length, ...clear);
      }
      if (side !== 0) {
        options.push(...candidates(d, w / 2, side + Math.sign(side) * size));
      } else {
        options.push(...candidates(d, w / 2, -11), ...candidates(d, w / 2, 11));
      }
      const specific = `${key}.${endpoint}`;
      const override =
        endpoint && adjustments.has(specific) ? specific : `${key}.${kind}`;
      const anchored = adjustments.get(override);
      if (anchored && "along" in anchored) {
        adjustments.delete(override);
        options.splice(
          0,
          options.length,
          at(anchored.along * length, anchored.gap ?? side),
        );
      }
      const target = layout.place(
        adjustments.has(override)
          ? [adjust(override, at(d, side), [0, 0])]
          : options,
        w + (kind === "total" ? 10 : 0),
        kind === "limit" ? 15 : size,
        upright,
        kind === "limit" ||
          kind === "total" ||
          kind === "mea" ||
          kind === "distance",
        true,
      );
      const box = layout.reserve(
        target,
        w + (kind === "total" ? 7 : 0),
        kind === "limit" ? 14 : kind === "total" ? 10 : size * 0.85,
        upright,
      );
      const alongTrack =
        (target[0] - at(0)[0]) * Math.cos(angle * rad) +
        (target[1] - at(0)[1]) * Math.sin(angle * rad);
      const sideGap =
        ((target[1] - at(0)[1]) * Math.cos(angle * rad) -
          (target[0] - at(0)[0]) * Math.sin(angle * rad)) *
        sign;
      const margins = Math.min(w / 2 + 1, length * 0.3);
      const shifts =
        Math.abs(sideGap) < 1
          ? [0, -6, 6, -10, 10, -14, 14]
          : [0, 3, -3, 6, -6, 9, 12]
              .map((n) => n * Math.sign(sideGap))
              .filter((n) => Math.abs(sideGap) + n >= size / 2 + 1);
      // Pinned labels get only small adjustments for an actual overlap.
      // Keep them on the same side of the leg and in the same section.
      const pinned = anchored && "along" in anchored;
      const lateral = pinned
        ? Math.abs(sideGap) < 1
          ? [0]
          : [0, 2, 4, 6].map((d) => d * Math.sign(sideGap))
        : shifts;
      const choices = lateral.flatMap((g) =>
        (pinned ? displacements.slice(0, 7) : displacements)
          .filter(
            (x) =>
              !x ||
              (x + alongTrack >= margins && x + alongTrack <= length - margins),
          )
          .map((x) => at(alongTrack + x, sideGap + g)),
      );
      const place = (target: Point) => {
        if (kind === "limit") {
          maximum(target, text, upright);
          return;
        }
        if (kind === "levels") {
          const direction = leg.levelsToward === "start" ? -1 : 1;
          const tip = angle + (direction === -1 ? 180 : 0);
          labels.push(
            item("enr-level-arrow", { transform: transform(target, tip) }),
          );
          label(
            labels,
            offset(target, [
              -2.2 * Math.cos(tip * rad),
              -2.2 * Math.sin(tip * rad),
            ]),
            text,
            size,
            kind,
            upright,
          );
          return;
        }
        if (kind === "total") {
          labels.push(
            item("enr-total", {
              transform: transform(
                target,
                angle + (totalToward === "start" ? 180 : 0),
              ),
              d: `M-${round(w / 2 + 1)} -5H${round(w / 2 + 1)}l3.2 5 -3.2 5H-${round(w / 2 + 1)}${totalToward === "both" ? "l-3.2 -5" : ""}Z`,
            }),
          );
        }
        // A course printed on the centreline interrupts the track, not
        // the coloured boundaries or coastlines in the layer beneath.
        if (kind === "course") {
          panels.push({
            center: target,
            width: w + 2,
            height: size * 0.87,
            angle: upright,
          });
        }
        label(labels, target, text, size, kind, upright);
      };
      movable.push({
        box,
        options: choices,
        avoidTracks: !pinned && kind !== "course",
        apply: place,
      });
    }
    const courseSize = metric("course-size");
    const distanceSize = metric("distance-size");
    const clearance = gap + (dir ? shieldHeight / 2 : 1) + distanceSize / 2;
    if (leg.courseAtStart !== undefined) {
      annotation(
        digits(leg.courseAtStart),
        courseSize,
        "course",
        0,
        start + 15,
        "courseAtStart",
      );
    }
    if (leg.courseAtEnd !== undefined) {
      annotation(
        digits(leg.courseAtEnd),
        courseSize,
        "course",
        0,
        end - 15,
        "courseAtEnd",
      );
    }
    if (leg.distance) {
      annotation(String(leg.distance), distanceSize, "distance", -clearance);
    }
    if (leg.mea) {
      annotation(leg.mea, metric("mea-size"), "mea", clearance);
    }
    if (leg.maa) {
      annotation(leg.maa, metric("mea-size"), "limit", -clearance - 9);
    }
    if (leg.levels) {
      annotation(
        leg.levels === "odd" ? "O" : "E",
        7,
        "levels",
        clearance,
        length * 0.25,
      );
    }
    if (leg.total) {
      annotation(
        String(leg.total),
        8,
        "total",
        -clearance - (leg.distance ? 10 : 1),
      );
    }
  }
  for (const [key, f] of Object.entries(chart.fixes)) {
    const p = resolve(key),
      size = metric("fix-size");
    const extra = typeof f !== "string" && f.onRequest;
    const placement = adjustments.get(`${key}.label`);
    const stacked =
      extra &&
      placement &&
      "offset" in placement &&
      Math.abs(placement.offset[0]) < 27;
    const info = extra
      ? stacked
        ? ["(On request", `${extra})`]
        : [`(On request ${extra})`]
      : [];
    const w = Math.max(
        measured(key, size),
        ...info.map((t) => measured(t, 6.6)),
      ),
      h = 9 + info.length * 7;
    const dx = w / 2 + 6,
      dy = h / 2 + 6;
    const options: Point[] = [
      [dx, 0],
      [-dx, 0],
      [0, -dy],
      [0, dy],
      [dx, -dy],
      [-dx, -dy],
      [dx, dy],
      [-dx, dy],
    ];
    const labelKey = `${key}.label`;
    const positioned = adjustments.has(labelKey);
    const center = layout.place(
      adjustments.has(labelKey)
        ? [adjust(labelKey, p, [0, 0])]
        : options.map((d) => offset(p, d)),
      w,
      h,
      0,
      true,
      true,
    );
    const box = layout.reserve(center, w, size * 0.86 + info.length * 7);
    const alternatives = [
      ...nearby(center, 8),
      ...options.flatMap((v) => nearby(offset(p, v), 4)),
    ];
    movable.push({
      box,
      options: positioned ? nearby(center, 6) : alternatives,
      avoidTracks: true,
      apply: (center) => {
        const top = -info.length * 3.5;
        label(labels, offset(center, [0, top]), key, size, "fix");
        info.forEach((text, i) => {
          const p = offset(center, [0, top + 8 + i * 7]);
          label(labels, p, text, 6.6, "request");
          panels.push({
            center: p,
            width: measured(text, 6.6) + 2,
            height: 8,
            angle: 0,
          });
        });
      },
    });
  }
  for (const pass of [movable, movable.toReversed()]) {
    for (const m of pass) {
      m.box = layout.refine(m.box, m.options, m.avoidTracks);
    }
  }
  for (const m of movable) m.apply(m.box.center);
  const routes = [...edges.values()].map((draw) => draw()).join("");
  if (routes) {
    tracks.splice(routeIndex, 0, item("enroute-track", { d: routes }));
  }
  if (adjustments.size) {
    throw new Error(
      `Unknown deconfliction targets: ${[...adjustments.keys()]}`,
    );
  }
  let border = `M${right} ${top}V${bottom}H${left}`;
  for (let x = right - 10; x > left; x -= 50) {
    border += `M${x} ${bottom}v-4`;
  }
  for (let y = bottom - 10; y > top; y -= 50) {
    border += `M${right} ${y}h-4`;
  }
  path(margin, "enroute-neatline", border);
  const north = chart.margins.north;
  if (north) {
    path(
      margin,
      "enroute-neatline",
      line([
        [left, top],
        [right, top],
      ]),
    );
    const baseline = top - 29;
    for (const [index, ruler] of north.rulers.entries()) {
      const x0 = geo(ruler.origin)[0];
      const first = Math.max(left, x0),
        last = Math.min(right, x0 + mile * ruler.miles);
      if (last <= first) continue;
      let ticks = `M${round(first)} ${round(baseline)}H${round(last)}`;
      for (let i = 0; i <= ruler.miles; i++) {
        const x = round(x0 + i * mile);
        if (x < first || x > last) continue;
        ticks += `M${x} ${round(baseline)}v${i % 5 === 0 ? 10 : 5}`;
        if (i % 10 === 0) {
          label(margin, [x, baseline + 9], String(i), 6.8, "scale");
        }
      }
      path(margin, "enr-scale", ticks);
      if (!index) {
        label(
          margin,
          [(first + last) / 2, baseline - 9],
          `1 INCH = ${north.milesPerInch} NAUTICAL MILES`,
          10.8,
          "scale",
        );
      }
    }
    for (const q of north.columns) {
      label(margin, [geo(q.at)[0], top - 11], q.text, 17, "airspace");
    }
    for (const q of north.continuations) {
      label(margin, [geo(q.at)[0], top - 7], q.text, 8.2, "fix");
    }
    for (const lon of longitudes) {
      const [x, y] = project(lat0, lon);
      const [u, v] = project(lat0 + 1, lon);
      const p = x + ((top - y) * (u - x)) / (v - y);
      if (
        p < left + 22 ||
        p > right - 22 ||
        north.continuations.some((t) => Math.abs(p - geo(t.at)[0]) < 35) ||
        north.columns.some((t) => Math.abs(p - geo(t.at)[0]) < 36)
      ) {
        continue;
      }
      label(
        margin,
        [p, top - 12],
        `${lon < 0 ? "W" : "E"}${String(Math.abs(lon)).padStart(3, "0")}°`,
        10.5,
        "radio",
      );
    }
  }
  const southExits = chart.margins.south.map((key) => resolve(key)[0]);
  chart.margins.columns.forEach((s, i) => {
    if (typeof s !== "string") {
      label(margin, [geo(s.at)[0], bottom + 12], s.text, 17, "airspace");
      return;
    }
    const cell = width / chart.margins.columns.length;
    const center = cell * (i + 0.5);
    const blocked = southExits.some((x) => Math.abs(center - x) < 38);
    const x = blocked ? cell * (i + 0.17) : center;
    label(margin, [x, bottom + 16], s, 16, "airspace");
  });
  for (const edge of ["east", "south"] as const) {
    for (const key of chart.margins[edge]) {
      const [x, y] = resolve(key);
      const caption = chart.margins.stations[key];
      const lines = caption
        ? [caption.name, `${caption.frequency} ${key}`]
        : [key];
      lines.forEach((s, i) => {
        label(
          margin,
          edge === "east" ? [right + 10 + i * 10, y] : [x, bottom + 8 + i * 9],
          s,
          8,
          "reference",
          edge === "east" ? -90 : 0,
        );
      });
    }
  }
  const footer = `${chart.title}   •   NOT FOR NAVIGATION`;
  if (height - bottom >= 23) {
    label(margin, [width / 2, height - 14], footer, 9, "footer");
  } else {
    // Edge-to-edge scans have no bottom margin. Keep the warning in a
    // clear corner and leave the radios and outbound tracks unobscured.
    const size = 8,
      warning = "NOT FOR NAVIGATION";
    const w = measured(warning, size) + 5;
    const positions: Point[] = [];
    for (const dy of [10, 23, 36, 49, 62]) {
      for (const x of [left + w / 2 + 5, right - w / 2 - 5, width / 2]) {
        positions.push([x, bottom - dy], [x, top + dy]);
      }
    }
    label(
      margin,
      layout.place(positions, w, 11, 0, true),
      warning,
      size,
      "footer",
    );
  }
  const clip = {
    ...item("clip", { id: "map" }),
    children: [
      item("rectangle-2", {
        x: left,
        y: top,
        width: right - left,
        height: bottom - top,
      }),
    ],
  };
  return {
    page: {
      viewBox: `${x0} ${y0} ${paperWidth} ${paperHeight}`,
      width: String(paperWidth),
      height: String(paperHeight),
      class: "jeppesen-chart jeppesen-chart-enroute enr",
      "data-annex": chart.id,
    },
    title: chart.title,
    description: "Historical training reproduction. Not for navigation.",
    drawing: [
      { style: ["chart-css-enroute"] },
      {
        draw: "definitions",
        children: [clip, ...[...definitions].map((reuse) => ({ reuse }))],
      },
      {
        ...item("group", {
          transform: `translate(${x0} ${y0}) scale(${scale})`,
        }),
        children: [
          item("rectangle-39", { width, height }),
          {
            ...item("group", { "clip-path": "url(#map)" }),
            children: content,
          },
          ...margin,
        ],
      },
    ],
  };
}

// VFR area charts

const smoothPath = (points: Point[]) => {
  const last = points.length - 1;
  const closed = pair(points[0]) === pair(points[last]);
  const handle = (a: Point, b: Point, c: Point, direction: number): Point => {
    const l1 = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const l2 = Math.hypot(c[0] - b[0], c[1] - b[1]);
    const f = (direction * (direction === 1 ? l2 : l1)) / (3 * (l1 + l2 || 1));
    return offset(b, [(c[0] - a[0]) * f, (c[1] - a[1]) * f]);
  };
  const curves = points.slice(1).map((b, i) => {
    const a = points[i];
    const prev = points[i - 1] ?? (closed ? points[last - 1] : a);
    const next = points[i + 2] ?? (closed ? points[1] : b);
    return `C${pair(handle(prev, a, b, 1))} ${pair(handle(a, b, next, -1))} ${pair(b)}`;
  });
  return `M${pair(points[0])}${curves.join("")}${closed ? "Z" : ""}`;
};

function compileVfr(input: unknown) {
  const str = z.string().check(z.minLength(1));
  const num = z.number();
  const line = z.array(coordinate).check(z.minLength(2));
  const box = z.tuple([num, num, num, num]);
  const kinds = [
    "urban",
    "river",
    "estuary",
    "lake",
    "coast",
    "stream",
    "secondary",
    "road",
    "rail",
  ] as const;
  const chartSchema = z.strictObject({
    type: z.literal("vfr"),
    id: str,
    aliases: chartAliases,
    airport: str,
    location: str,
    city: str,
    index: str,
    date: str,
    scale: str,
    canvas: pointSchema,
    frame: box,
    projection: projectionSchema,
    header: z.strictObject({
      left: num,
      split: num,
      bottom: num,
      rows: z.array(num),
      dateX: num,
      indexX: num,
      manualX: num,
      elevation: str,
      position: coordinate,
      distance: str,
      atis: str,
      runway: str,
      ils: str,
      copyright: str,
    }),
    communications: z.array(
      z.strictObject({
        service: str,
        name: str,
        frequencies: str,
        vdf: z.optional(str),
        language: z.optional(str),
        ground: z.optional(z.tuple([str, str])),
      }),
    ),
    terrain: z.partialRecord(z.enum(kinds), z.array(line)),
    pylonSpacing: z.optional(positive),
    smoothTerrain: z._default(z.array(z.enum(kinds)), []),
    latitudeStep: z._default(z.int().check(z.minimum(1)), 10),
    landmarks: z.array(
      z.strictObject({
        at: coordinate,
        symbol: z.enum([
          "heliport",
          "marsh",
          "beacon",
          "church",
          "model",
          "junction",
          "aerodrome",
          "parachute",
          "glider",
        ]),
        angle: z.optional(num),
      }),
    ),
    elevations: z.array(
      z.strictObject({
        at: coordinate,
        feet: num,
        symbol: z.enum(["spot", "obstacle", "lit", "turbines", "mast"]),
        routeGap: z.optional(z.tuple([num, num, positive])),
        offset: pointSchema,
        boxed: z.optional(z.boolean()),
      }),
    ),
    boundaries: z.array(
      z.strictObject({
        type: z.enum([
          "ctr",
          "atz",
          "tma",
          "hatched",
          "restricted",
          "corridor",
          "limit",
          "perimeter",
          "reserve",
          "wire",
        ]),
        via: line,
        smooth: z.optional(z.boolean()),
        arcs: arcSchema,
      }),
    ),
    airspace: z.array(
      z.strictObject({
        box,
        title: z.optional(str),
        leader: z.optional(z.tuple([pointSchema, pointSchema])),
        limits: z.array(str),
        divide: z.int(),
        size: z.optional(num),
        classes: z.optional(z.tuple([str, str])),
      }),
    ),
    notes: z.array(
      z.strictObject({
        box,
        lines: z.array(str),
        size: num,
        divide: z.optional(z.int()),
        footnote: z.optional(str),
      }),
    ),
    waypoints: z.optional(z.record(str, coordinate)),
    fixes: z.record(
      str,
      z.strictObject({
        ident: z.optional(str),
        inset: z.optional(box),
        connection: z.optional(pointSchema),
        symbolOffset: z.optional(pointSchema),
        at: coordinate,
        reporting: z.enum(["compulsory", "request", "hold"]),
        landmark: z.optional(str),
        radial: z.optional(str),
        coordinates: z.optional(z.enum(["stack", "line"])),
        align: z.optional(z.enum(["start", "end"])),
      }),
    ),
    stations: z.record(
      str,
      z.strictObject({
        at: coordinate,
        type: z.enum(["vor-dme", "ndb"]),
        frequency: str,
        label: z.optional(str),
        rose: z.optional(z.boolean()),
      }),
    ),
    runway: z.tuple([coordinate, coordinate]),
    routes: z.array(
      z.strictObject({
        via: z.array(str).check(z.minLength(2)),
        advisory: z.optional(z.boolean()),
        smooth: z.optional(z.boolean()),
        failure: z.optional(z.boolean()),
        direction: z.enum(["inbound", "outbound", "both", "none"]),
        curvedEndArrow: z.optional(z.boolean()),
        clearance: z.optional(pointSchema),
        name: z.optional(str),
        segment: z.optional(z.int()),
        nameAt: z.optional(num),
        courses: z.optional(
          z.array(
            z.strictObject({
              course: num,
              along: num,
              side: num,
              segment: z.optional(z.int()),
            }),
          ),
        ),
      }),
    ),
    labels: z.array(
      z.strictObject({
        at: coordinate,
        text: str,
        angle: z.optional(num),
        size: num,
        role: z.enum([
          "town",
          "hydro",
          "major",
          "ident",
          "zone",
          "special",
          "green",
          "landmark",
          "plain",
          "display",
        ]),
      }),
    ),
    north: pointSchema,
    kilometres: pointSchema,
    deconfliction: z.record(str, pointSchema),
  });
  const minutes = (n: number, lat: boolean) => {
    const m = Math.round(Math.abs(n) * 600);
    const hemi = lat ? (n < 0 ? "S" : "N") : n < 0 ? "W" : "E";
    return `${hemi}${String(Math.floor(m / 600)).padStart(lat ? 2 : 3, "0")} ${((m % 600) / 10).toFixed(1).padStart(4, "0")}`;
  };
  const c = chartSchema.parse(input);
  const [width, height] = c.canvas;
  const [l, t, r, b] = c.frame;
  const project = projection(c.projection);
  const geo = (s: string) => project(...degrees(s));
  const defs = new Set<string>();
  const element = (
    draw: string,
    attrs: Record<string, string | number>,
    text?: string,
  ) => ({
    draw,
    geometry: Object.fromEntries(
      Object.entries(attrs).map(([k, v]) => [
        k,
        typeof v === "number" ? String(round(v)) : v,
      ]),
    ),
    text,
  });
  const map: ReturnType<typeof element>[] = [];
  const page: typeof map = [];
  let target = map;
  const path = (
    type: string,
    points: Point[],
    weight?: number,
    smooth = false,
  ) => {
    const d = smooth ? smoothPath(points) : `M${points.map(pair).join(" ")}`;
    target.push(
      element(`vfr-${type}`, weight ? { d, "stroke-width": weight } : { d }),
    );
  };
  const rule = (x: number, y: number, u: number, v: number, weight = 1.6) =>
    path(
      "rule",
      [
        [x, y],
        [u, v],
      ],
      weight,
    );
  const rect = ([x, y, width, height]: number[], weight = 2, blue = false) => {
    target.push(
      element(blue ? "vfr-airspace" : "vfr-panel", {
        x,
        y,
        width,
        height,
        "stroke-width": weight,
      }),
    );
  };
  const mark = (name: string, p: Point, angle = 0, scale = 1) => {
    if (name === "vfr-model") defs.add("vfr-stipple");
    defs.add(name);
    target.push(
      element("symbol", {
        href: `#${name}`,
        transform: `translate(${pair(p)}) rotate(${round(angle)}) scale(${scale})`,
      }),
    );
  };
  const text = (
    p: Point,
    value: string,
    size: number,
    role = "plain",
    angle = 0,
    anchor = "middle",
  ) => {
    target.push(
      element(
        "enr-label",
        {
          transform: `translate(${pair(p)}) rotate(${round(angle)})`,
          "font-size": size,
          "text-anchor": anchor,
          class: role,
        },
        value,
      ),
    );
  };
  for (const kind of kinds) {
    const lines = (c.terrain[kind] ?? []).map((line) => line.map(geo));
    const strokes = kind === "road" ? [kind, "median", "divider"] : [kind];
    const smooth = c.smoothTerrain.includes(kind);
    for (const stroke of strokes) {
      for (const points of lines) path(stroke, points, undefined, smooth);
    }
  }
  for (const a of c.boundaries) {
    if (a.type === "restricted") defs.add("vfr-blue");
    if (a.type === "corridor") defs.add("vfr-hatch");
    if (a.type === "reserve") defs.add("vfr-green");
    const points = a.via.map(geo);
    if (a.type === "hatched") defs.add("vfr-stripes");
    if (a.arcs.length) {
      if (a.smooth) throw new Error("Cannot smooth a circular boundary");
      map.push(
        element(`vfr-${a.type}`, { d: arcPath(a.type, points, a.arcs) }),
      );
    } else {
      path(a.type, points, undefined, a.smooth);
    }
    if (a.type === "wire" && c.pylonSpacing) {
      const legs = points.slice(1).map((p, i) => legGeometry(points[i], p));
      const length = legs.reduce((total, leg) => total + leg.length, 0);
      const count = Math.round(length / c.pylonSpacing);
      if (!count) continue;
      const step = length / count;
      legs.reduce((start, leg) => {
        const end = start + leg.length;
        const first = Math.ceil(start / step - 0.5);
        for (let i = first; i < count; i++) {
          const at = step * (i + 0.5);
          if (at >= end) break;
          mark("vfr-pylon", leg.at(at - start), leg.upright);
        }
        return end;
      }, 0);
      continue;
    }
    if (a.type === "wire") {
      for (const [i, p] of points.slice(1).entries()) {
        const leg = legGeometry(points[i], p);
        const count = Math.floor(leg.length / 95);
        for (let tick = 0; tick < count; tick++) {
          text(
            leg.at(((tick + 0.5) * leg.length) / count, 5),
            "T",
            14,
            "zone",
            leg.upright,
          );
        }
      }
    }
  }
  for (const m of c.landmarks) mark(`vfr-${m.symbol}`, geo(m.at), m.angle);
  for (const e of c.elevations) {
    const p = geo(e.at);
    if (!e.routeGap) mark(`vfr-${e.symbol}`, p);
    const q = offset(p, e.offset);
    if (e.boxed) rect([q[0] - 37, q[1] - 14, 74, 28]);
    text(
      q,
      `${e.feet}′`,
      e.boxed ? 24 : 16,
      e.boxed ? "display" : e.symbol === "spot" ? "ident" : "height",
    );
  }
  for (const label of c.labels) {
    text(geo(label.at), label.text, label.size, label.role, label.angle);
  }
  const positions = new Map(
    Object.entries({ ...c.fixes, ...c.stations }).map(([id, f]) => [
      id,
      geo(f.at),
    ]),
  );
  for (const [id, pos] of Object.entries(c.waypoints ?? {})) {
    if (positions.has(id)) throw new Error(`Duplicate waypoint ${id}`);
    positions.set(id, geo(pos));
  }
  const resolve = (id: string) => {
    const f = c.fixes[id];
    if (f?.inset && f.connection) {
      return offset([f.inset[0], f.inset[1]], f.connection);
    }
    const p = positions.get(id);
    if (p && f?.symbolOffset) return offset(p, f.symbolOffset);
    if (p) return p;
    if (!/^[NS]\d/.test(id)) throw new Error(`Unknown VFR point ${id}`);
    return geo(id);
  };
  for (const route of c.routes) {
    const points = route.via.map(resolve);
    const legs = points.slice(1).map((p, i) => legGeometry(points[i], p));
    const first = legs[0],
      last = legs[legs.length - 1];
    const [start, end] = route.clearance ?? [0, 0];
    const startPoint = first.at(start);
    const endPoint = last.at(last.length - end);
    path(
      route.failure ? "failure" : route.advisory ? "advisory" : "route",
      [startPoint, ...points.slice(1, -1), endPoint],
      undefined,
      route.smooth,
    );
    const scale = route.advisory ? 0.9 : 1;
    if (["inbound", "both"].includes(route.direction)) {
      mark("vfr-direction", startPoint, first.angle + 180, scale);
    }
    if (["outbound", "both"].includes(route.direction)) {
      const arrow = route.curvedEndArrow
        ? "vfr-curved-direction"
        : "vfr-direction";
      mark(arrow, endPoint, last.angle, scale);
    }
    const leg = legs[route.segment ?? 0];
    if (!leg) throw new Error("Missing route label segment");
    if (route.name) {
      text(
        leg.at(leg.length * (route.nameAt ?? 0.5), -15),
        route.name,
        21,
        "major",
        leg.upright,
      );
    }
    for (const { course, along, side, segment } of route.courses ?? []) {
      const track = legs[segment ?? 0];
      if (!track) throw new Error("Missing VFR course segment");
      text(
        track.at(track.length * along, side),
        `${String(course).padStart(3, "0")}°`,
        23,
        "course",
        track.upright,
      );
    }
  }
  for (const e of c.elevations) {
    if (!e.routeGap) continue;
    const [dx, dy, r] = e.routeGap;
    const p = geo(e.at);
    const [cx, cy] = offset(p, [dx, dy]);
    map.push(element("circle-2", { cx, cy, r }));
    mark(`vfr-${e.symbol}`, p);
  }
  for (const a of c.airspace) {
    const [x, y, w, h] = a.box;
    const step = h / a.limits.length;
    const size = a.size ?? 20;
    if (a.leader) {
      const [from, to] = a.leader;
      path("leader", a.leader);
      mark("vfr-pointer", to, legGeometry(from, to).angle);
    }
    rect(a.box, 1.3, true);
    if (a.title) text([x + w / 2, y - 2], a.title, size, "airspace");
    rule(x, y + a.divide * step, x + w, y + a.divide * step, 1.25);
    for (const [i, line] of a.limits.entries()) {
      const small = a.classes && i > 1 && i < a.limits.length - 1;
      text(
        [x + w / 2, y + (i + 0.5) * step],
        line,
        small ? size * 0.72 : size,
        "zone",
      );
    }
    if (a.classes) {
      text([x + w - 18, y + a.divide * step], a.classes[0], size, "special");
      text([x + w - 18, y + h - step], a.classes[1], size, "special");
      rule(x, y + h - step, x + w - 40, y + h - step, 1.2);
    }
  }
  for (const note of c.notes) {
    const [x, y, w, h] = note.box;
    const step = h / note.lines.length;
    rect(note.box, note.lines.length > 1 ? 4 : 2);
    if (note.divide) {
      rule(x, y + step * note.divide, x + w, y + step * note.divide, 2.4);
    }
    note.lines.forEach((s, i) => {
      text([x + w / 2, y + step * (i + 0.5)], s, note.size, "display");
    });
    if (note.footnote) {
      rect([x, y + h, w, 24], 3);
      text([x + w / 2, y + h + 12], note.footnote, 15, "major");
    }
  }
  for (const [id, s] of Object.entries(c.stations)) {
    const p = resolve(id),
      q = offset(p, c.deconfliction[id] ?? [0, -55]);
    const [x, y] = q;
    const leg = legGeometry(q, p);
    path("route", [q, leg.at(leg.length - 16)]);
    mark(
      "vfr-direction",
      leg.at(leg.length - (s.rose ? 36 : 16)),
      leg.angle,
      0.8,
    );
    if (s.rose) {
      mark("vfr-rose", p);
      text(offset(p, [0, -21]), "0", 12, "major");
      text(offset(p, [0, 21]), "18", 12, "major");
    }
    if (s.type === "ndb") {
      mark("vfr-ndb", p);
    } else {
      mark("enr-vor-dme", p, 0, 1.35);
    }
    rect([x - 63, y - 22, 126, 44], 2.7);
    if (s.label) text([x, y - 22], s.label, 15, "major");
    text([x, y - 1], `${s.frequency} ${id}`, 21, "display");
    const { pulses, unit } = chartMorse(id, 52);
    pulses.reduce(
      (end, pulse) => {
        const start = end + pulse.gap * unit;
        const next = start + pulse.width * unit;
        rule(start, y + 14, next, y + 14, 3);
        return next;
      },
      x - 26 - unit,
    );
  }
  path("runway", c.runway.map(geo));
  path("centre", c.runway.map(geo));
  const { header: h } = c;
  const [lat, lon] = degrees(c.projection.origin);
  for (let i = -60; i <= 60; i++) {
    const [x] = project(lat, lon + i / 60);
    const [, y] = project(lat + i / 60, lon);
    const tick = i % 5 ? 12 : 21;
    if (x > l && x < r) {
      const edge = x < h.left ? t : h.bottom;
      if (!c.notes.some((n) => n.box[1] <= t + 1 && x < n.box[0] + n.box[2])) {
        rule(x, edge, x, edge + tick);
      }
      rule(x, b, x, b - tick);
      if (i % 10 === 0) {
        const label = minutes(lon + i / 60, false)
          .slice(2, -2)
          .replace(" ", "-");
        const covered = c.notes.some(({ box: [left, top, w, height] }) => {
          return (
            top <= edge + 30 &&
            top + height >= edge &&
            x >= left - 24 &&
            x <= left + w + 24
          );
        });
        if (!covered) text([x, edge + 30], label, 13, "major");
        text([x, b - 30], label, 13, "major");
      }
    }
    if (y > t && y < b) {
      rule(l, y, l + tick, y);
      if (y > h.bottom) rule(r, y, r - tick, y);
      if (i % c.latitudeStep === 0) {
        const label = minutes(lat + i / 60, true)
          .slice(1, -2)
          .replace(" ", "-");
        text([l + 38, y], label, 13, "major");
        const covered = c.airspace.some(({ box: [x, top, w, height] }) => {
          return x + w > r - 60 && y > top - 20 && y < top + height + 8;
        });
        if (y > h.bottom + 9 && !covered) {
          const inset = i % 10 === 0 ? 38 : 46;
          text([r - inset, y], label, 13, "major");
        }
      }
    }
  }
  for (const [id, f] of Object.entries(c.fixes)) {
    const p = resolve(id);
    const [lat, lon] = degrees(f.at);
    const latitude = minutes(lat, true),
      longitude = minutes(lon, false);
    if (f.inset) {
      const [x, y, w, h] = f.inset;
      const right = f.align === "end";
      const anchor = right ? "end" : "start";
      const left = right ? x + w - 48 : x + 6;
      rect(f.inset, 3.8);
      mark(`vfr-${f.reporting}`, [x + w - 22, y + 24]);
      text([left, y + 13], id, 21, "rep", 0, anchor);
      const mid = left + (right ? -56 : 56);
      rect([mid - 56, y + 25, 112, 21]);
      text([mid, y + 35], f.radial ?? "", 17, "major");
      const lines =
        h > 100 ? [latitude, longitude] : [`${latitude}  ${longitude}`];
      lines.forEach((s, i) => {
        text([left, y + 58 + i * 19], s, 17, "major", 0, anchor);
      });
      const names = f.landmark?.split("\n") ?? [];
      names.forEach((s, i) => {
        text(
          [left, y + h - 11 - (names.length - i - 1) * 18],
          s,
          15,
          "landmark",
          0,
          anchor,
        );
      });
      continue;
    }
    mark(`vfr-${f.reporting}`, p);
    const [x, y] = offset(p, c.deconfliction[id] ?? [0, 30]);
    const align = f.align ?? "start";
    text([x, y], f.ident ?? id, 21, "rep", 0, align);
    if (f.radial) {
      const mid = x + (align === "end" ? -57 : 57);
      rect([mid - 58, y + 12, 116, 22]);
      text([mid, y + 23], f.radial, 16.5, "major");
    }
    const coords =
      f.coordinates === "line"
        ? [`${latitude}  ${longitude}`]
        : f.coordinates
          ? [latitude, longitude]
          : [];
    const baseline = y + (f.radial ? 45 : 22);
    coords.forEach((s, i) => {
      text([x, baseline + i * 19], s, 17, "major", 0, align);
    });
    f.landmark?.split("\n").forEach((s, i) => {
      text(
        [x, baseline + (coords.length + i) * 19],
        s,
        15.5,
        "landmark",
        0,
        align,
      );
    });
  }
  for (const id of Object.keys(c.deconfliction)) {
    if (!positions.has(id)) throw new Error(`Unknown VFR label ${id}`);
  }
  const [nx, ny] = c.north;
  mark("vfr-wind", c.north);
  text([nx - 16, ny - 23], "1° W", 13, "special", -101);
  text([nx, ny + 9], "Altitudes in ft", 13, "special");
  text([nx, ny + 24], "Distances in NM", 13, "special");
  target = page;
  const { left, split, bottom } = h;
  path(
    "rule",
    [
      [l, t],
      [l, b],
      [r, b],
      [r, bottom],
      [left, bottom],
      [left, t],
      [l, t],
    ],
    3.8,
  );

  rect([left, t, split - left, bottom - t], 3.7);
  if (
    h.rows.length !== c.communications.length ||
    h.rows.reduce((a, b) => a + b, t) !== bottom
  ) {
    throw new Error("Invalid communications table height");
  }
  for (const [i, row] of c.communications.entries()) {
    const y = h.rows.slice(0, i).reduce((a, b) => a + b, t);
    const baseline = y + (row.ground ? 58 : h.rows[i] * 0.66);
    if (i) rule(left, y, split, y);
    text([left + 18, y + 15], row.service, 16, "plain", 0, "start");
    if (row.vdf) text([split - 16, y + 15], row.vdf, 16, "plain", 0, "end");
    text([left + 26, baseline], row.name, 16.5, "plain", 0, "start");
    text([left + 225, baseline], row.frequencies, 21, "display", 0, "start");
    if (row.language) text([left + 167, baseline + 21], row.language, 16);
    if (row.ground) {
      text([left + 26, bottom - 19], row.ground[0], 17, "plain", 0, "start");
      text([left + 193, bottom - 19], row.ground[1], 21, "display", 0, "start");
    }
  }
  const [fieldLat, fieldLon] = degrees(h.position);
  const [airport, country] = c.location.split(", ");
  text([split + 12, t + 14], c.airport, 25, "display", 0, "start");
  text([split + 12, t + 45], `Elev ${h.elevation}`, 23, "plain", 0, "start");
  text([split + 12, t + 80], minutes(fieldLat, true), 20, "plain", 0, "start");
  text(
    [split + 12, t + 101],
    minutes(fieldLon, false),
    20,
    "plain",
    0,
    "start",
  );
  text([r, t - 18], c.city, 25, "display", 0, "end");
  text([r, t + 13], airport, 22, "plain", 0, "end");
  text([r, t + 44], country, 22, "display", 0, "end");
  text([r, t + 100], h.distance, 19, "plain", 0, "end");
  const y = bottom - 141;
  rect([split, y, r - split, 141], 3.5);
  text([split + 16, y + 18], "ATIS", 16, "plain", 0, "start");
  text([split + 73, y + 18], h.atis, 22, "display", 0, "start");
  text([split + 16, y + 52], "*ILS/DME freq paired.", 17, "plain", 0, "start");
  rule(split, y + 69, r, y + 69);
  rule(split, y + 90, r, y + 90);
  const half = (r - split) / 2;
  for (const x of [split, split + half]) {
    rule(x, y + 69, x, bottom, 2.4);
    rule(x + 52, y + 69, x + 52, bottom);
    text([x + 26, y + 79], "RWY", 16);
    text([x + half / 2 + 26, y + 79], "ILS", 16);
  }
  text([split + 26, y + 108], h.runway, 17);
  text([split + half / 2 + 26, y + 108], h.ils, 17);
  mark("vfr-brand", [l + 3, t - 22]);
  text([l + 55, t - 14], "JEPPESEN", 21, "display", 0, "start");
  text([h.dateX, t - 13], c.date, 17);
  const indexX = h.indexX;
  mark("vfr-index", [indexX, t - 16]);
  text([indexX + 3, t - 16], c.index, 20, "fine");
  text([h.manualX, t - 19], "GSPRM", 22, "display");
  text([r + 15, bottom - 70], `SCALE ${c.scale}`, 16, "plain", 90);
  text([l, b + 13], "NOT FOR NAVIGATIONAL USE.", 14, "major", 0, "start");
  text([r, b + 13], h.copyright, 14, "major", 0, "end");
  const mile = Math.abs(c.projection.north[1]) / 60;
  const [zero, count] = c.kilometres;
  for (let i = 0; i <= count; i++) {
    const y = zero - (i * mile) / 1.852;
    const major = i % 5 === 0;
    rule(l - (major ? 21 : 12), y, l, y);
    if (major && i > 0) text([l - 14, y - 11], String(i), 15);
  }
  text([l - 14, zero - 13], "km", 15, "plain", -90);
  const scaleLength = mile * 22;
  const scaleY = b - scaleLength;
  for (let i = 0; i <= 22; i++) {
    const y = scaleY + i * mile;
    const x = r + (i % 2 === 0 ? 22 : 12);
    if (y > bottom + 14) rule(r, y, x, y);
    if (y > bottom + 16 && i < 22 && i % 2 === 0) {
      text([r + 13, y - 12], String(22 - i), 15);
    }
  }
  text([r + 12, b - 16], "NM", 14, "plain", 90);
  text(
    [l - 16, b - 175],
    "Historical training chart   •   Altitudes in ft   •   Distances in NM",
    12,
    "plain",
    -90,
  );
  text(
    [l - 16, height - 42],
    "Historical study reproduction. NOT FOR NAVIGATIONAL USE.",
    17,
    "landmark",
    0,
    "start",
  );
  text(
    [l - 16, height - 20],
    "Source: Jeppesen Sanderson, Inc. 2018",
    17,
    "landmark",
    0,
    "start",
  );
  return {
    page: {
      viewBox: `0 0 ${width} ${height}`,
      width: String(width),
      height: String(height),
      class: "jeppesen-chart vfr",
      "data-annex": c.id,
    },
    title: `${c.location} VFR ${c.index}`,
    description: "Historical training reproduction. Not for navigation.",
    drawing: [
      { style: ["chart-css-vfr"] },
      {
        draw: "definitions",
        children: [
          {
            draw: "clip",
            geometry: { id: "map" },
            children: [
              element("rectangle-2", {
                x: l,
                y: t,
                width: r - l,
                height: b - t,
              }),
            ],
          },
          ...[...defs].map((reuse) => ({ reuse })),
        ],
      },
      element("rectangle-39", { width, height }),
      { draw: "group", geometry: { "clip-path": "url(#map)" }, children: map },
      ...page,
    ],
  };
}

// Terminal charts

function compileTerminal(input: unknown) {
  const num = z.number(),
    tuple = z.tuple([num, num]),
    name = z.string().check(z.minLength(1));
  const location = z.union([
    name,
    tuple,
    z.strictObject({ ref: name, offset: tuple }),
  ]);
  const named = z.record(
    name,
    z.strictObject({ at: z.union([tuple, name]), type: name }),
  );
  const sections = new Set(
    "routingTable groundSpeed grid moras briefing pavement routes buildings footer initialClimb airports dmeTable boxes restrictions descent frame missedApproachIcons stationDetails plan windows reportingPoints terrain minima lights calloutNote runwayInfo msa hotspots header profile north obstacles aerodrome annotations limits marginNotes runway holding procedures procedureTitle hotspotTable legend arrivals communications routing titleBox scale".split(
      " ",
    ),
  );
  const blocks = new Set([
    ...sections,
    ..."airspace briefingCell commBox commRow contingency contourLegend descentTable dmeArc fafMalteseCross fix fixes highestElevation hotspot lightingDiagram localizer minimumsCircling missedApchText missedApproachTrack navaidBox ndb noteBox primaryVor profileFix profilePath radial routeSegment speedWarning spotElevation starTitleBox stations waypoint".split(
      " ",
    ),
  ]);
  const chartSchema = z.catchall(
    z.object({
      type: z.enum([
        "star",
        "sid",
        "airport",
        "approach",
        "radar",
        "procedures",
      ]),
      id: name,
      aliases: chartAliases,
      airport: name,
      index: name,
      canvas: tuple,
      projection: z.optional(projectionSchema),
      fixes: z.optional(named),
      stations: z.optional(named),
      schematic: z.optional(z.record(name, tuple)),
      windows: z.optional(z.record(name, z.array(z.array(tuple)))),
    }),
    z.array(z.record(name, z.unknown())),
  );
  const color = z.enum([
    "ink",
    "paper",
    "water",
    "peak",
    "contour",
    "coast",
    "hotspot",
    "radio",
    "warning",
    "lowland",
    "upland",
    "mountain",
    "pavement",
    "muted",
  ]);
  const fields = [
    "text",
    "value",
    "altitude",
    "bearing",
    "frequency",
    "level",
    "elevation",
    "coordinate",
    "ident",
    "field",
  ] as const;
  const feature = z.strictObject({
    at: z.optional(location),
    angle: z.optional(num),
    scale: z.optional(num),
    text: z.optional(name),
    value: z.optional(name),
    altitude: z.optional(name),
    bearing: z.optional(name),
    frequency: z.optional(name),
    level: z.optional(name),
    elevation: z.optional(name),
    coordinate: z.optional(name),
    ident: z.optional(name),
    field: z.optional(name),
    bold: z.optional(z.boolean()),
    center: z.optional(z.boolean()),
    italic: z.optional(z.boolean()),
    tone: z.optional(color),
    size: z.optional(num),
    fit: z.optional(num),
    tracking: z.optional(num),
    align: z.optional(z.enum(["middle", "end"])),
    symbol: z.optional(name),
    nav: z.optional(name),
    morse: z.optional(name),
    via: z.optional(z.array(location)),
    outlines: z.optional(z.array(z.array(location))),
    closed: z.optional(z.boolean()),
    window: z.optional(name),
    surface: z.optional(color),
    boundary: z.optional(color),
    weight: z.optional(num),
    broken: z.optional(z.boolean()),
    runway: z.optional(name),
    radius: z.optional(num),
    minor: z.optional(num),
    extent: z.optional(tuple),
    corner: z.optional(num),
    arrow: z.optional(z.enum(["leader", "track", "bearing", "hold"])),
  });
  const symbols = new Map(
    Object.entries({
      spot: "sym-spot",
      intersection: "sym-fix",
      compulsory: "sym-fix-c",
      initial: "sym-fix-iaf",
      rnav: "sym-wp",
      flyover: "sym-wp-fo",
      maltese: "sym-mc",
      unlit: "sym-obs-u",
      tower: "sym-obs-t",
      ndb: "sym-ndb",
      vorDme: "vor-dme-rose",
      north: "sym-north-globe",
      direction: "track-tip",
      "flyover-intersection": "flyover-intersection",
    }),
  );
  const arrows = {
    leader: "plate-arrowhead",
    track: "arr-route",
    bearing: "arr-bearing",
    hold: "arr-hold",
  };
  type Position = z.infer<typeof location>;
  type Data = Record<string, unknown>;
  type Attr = Record<string, number | string>;
  const record = z.record(name, z.unknown());
  const transform = (p: Point, a = 0) =>
    `translate(${pair(p)})${a ? ` rotate(${a})` : ""}`;
  const element = (draw: string, attrs: Attr, text?: string) => ({
    draw,
    geometry: Object.fromEntries(
      Object.entries(attrs).map(([k, v]) => [k, String(v)]),
    ),
    text,
  });
  const radio = z.strictObject({
    at: tuple,
    service: name,
    frequency: name,
    spacing: num,
    sizes: tuple,
  });
  const spot = z.strictObject({
    at: location,
    caption: location,
    feet: name,
    size: num,
  });
  const required = {
    star: ["routes", "plan"],
    sid: ["plan"],
    airport: ["runway", "aerodrome"],
    approach: ["profile"],
    radar: ["limits"],
    procedures: ["procedures"],
  };
  const terrainKinds = new Map(
    Object.entries({
      coastline: "coast",
      contours: "contour",
      water: "water",
      lowland: "lowland",
      mountain: "mountain",
      upland: "upland",
      peak: "peak",
    }),
  );
  const clearance = z.tuple([
    num.check(z.nonnegative()),
    num.check(z.nonnegative()),
  ]);
  const arcLabel = z.strictObject({
    center: location,
    radius: num.check(z.positive()),
    angle: num,
    text: name,
    size: num,
    reverse: z.optional(z.boolean()),
  });
  const heading = z.strictObject({ at: tuple, title: name, size: num });
  const paragraph = z.strictObject({ at: tuple, lines: z.array(name) });
  const profilePoint = z.strictObject({
    at: tuple,
    ident: name,
    labels: z.array(name),
    sizes: z.array(num),
    spacing: num,
    fit: num,
  });
  const placed = { at: location, angle: num };
  const runwayEnd = z.strictObject({ ...placed, number: name, bearing: name });
  const graduations = z.strictObject({
    ...placed,
    count: z.int().check(z.gte(1), z.lte(2000)),
    spacing: num,
    phase: z.int().check(z.nonnegative()),
    direction: z.union([z.literal(-1), z.literal(1)]),
  });
  const courseBlock = z.strictObject({
    ...placed,
    course: name,
    category: name,
    size: num,
    direction: z.enum(["left", "right"]),
    stacked: z.optional(z.boolean()),
  });

  const chart = chartSchema.parse(input);
  if (
    !required[chart.type].some(
      (k) => Array.isArray(chart[k]) && chart[k].length,
    )
  ) {
    throw new Error(
      "Missing " +
        chart.type +
        " section (" +
        required[chart.type].join(" or ") +
        ")",
    );
  }
  const project = chart.projection && projection(chart.projection);
  const anchors = new Map<string, { p: Point; type: string }>();
  const resolve = (key: string) => {
    const anchor = anchors.get(key);
    if (!anchor) {
      throw new Error(`Unknown terminal point: ${key}`);
    }
    return anchor;
  };
  const position = (v: Position): Point => {
    if (Array.isArray(v)) {
      return v;
    }
    if (typeof v !== "string") {
      return offset(resolve(v.ref).p, v.offset);
    }
    if (!/^[NS]\d/.test(v) || !v.includes(" ")) {
      return resolve(v).p;
    }
    if (!project) {
      throw new Error(`Missing projection for ${v}`);
    }
    return project(...degrees(v));
  };
  for (const [key, f] of [
    ...Object.entries(chart.fixes ?? {}),
    ...Object.entries(chart.stations ?? {}),
  ]) {
    if (anchors.has(key)) {
      throw new Error(`Duplicate terminal point: ${key}`);
    }
    const override = chart.schematic?.[key];
    if (override && typeof f.at === "string") {
      degrees(f.at);
    }
    anchors.set(key, { p: override ?? position(f.at), type: f.type });
  }
  for (const key of Object.keys(chart.schematic ?? {})) {
    resolve(key);
  }
  const definitions = new Set<string>();
  const reuse = (id: string) => {
    definitions.add(id);
    return `#${id}`;
  };
  const windows = Object.entries(chart.windows ?? {}).map(([id, areas]) => ({
    draw: "clip",
    geometry: { id },
    children: [
      element("clip-cutouts", {
        d: areas.map((a) => `M${a.map(pair).join(" ")}Z`).join(""),
      }),
    ],
  }));
  const content: (
    | ReturnType<typeof element>
    | { plate: string; transform: string; fields: Data }
    | { morse: string; at: Point; size: Point }
  )[] = [];
  function render(
    scope: string,
    entries: Data[],
    parent: Data = {},
    clip?: string,
  ) {
    for (const data of entries) {
      const keys = Object.keys(data);
      const key = keys[0];
      if (
        keys.length === 1 &&
        typeof data[key] === "object" &&
        !Array.isArray(data[key])
      ) {
        const group = record.parse(data[key]);
        if (key === "arcLabel") {
          const a = arcLabel.parse(group);
          const [x, y] = position(a.center);
          const sign = a.reverse ? -1 : 1,
            chars = Array.from(a.text);
          chars.forEach((text, i) => {
            const radians =
              (a.angle * Math.PI) / 180 +
              (sign * (i - (chars.length - 1) / 2) * a.size * 0.71) / a.radius;
            if (text.trim()) {
              render(
                scope,
                [
                  {
                    text,
                    at: [
                      x + a.radius * Math.cos(radians),
                      y + a.radius * Math.sin(radians),
                    ],
                    angle: (radians * 180) / Math.PI + sign * 90,
                    size: a.size,
                    align: "middle",
                    tone: "warning",
                  },
                ],
                {},
                clip,
              );
            }
          });
        } else if (key === "heading") {
          const h = heading.parse(group);
          render(
            scope,
            [{ text: h.title, at: h.at, size: h.size, bold: true }],
            {},
            clip,
          );
        } else if (key === "paragraph") {
          const p = paragraph.parse(group);
          render(
            scope,
            p.lines.map((text, i) => ({
              text,
              at: offset(p.at, [0, 24 * i]),
              size: 19.5,
            })),
            {},
            clip,
          );
        } else if (key === "profilePoint") {
          const p = profilePoint.parse(group);
          if (p.labels.length + 1 !== p.sizes.length) {
            throw new Error("Missing profile label size");
          }
          render(
            scope,
            [p.ident, ...p.labels].map((text, i) => ({
              text,
              at: offset(p.at, [0, p.spacing * i]),
              size: p.sizes[i],
              bold: true,
              align: "middle",
              fit: p.fit,
            })),
            {},
            clip,
          );
        } else if (
          key === "courseBlock" ||
          key === "runwayEnd" ||
          key === "graduations"
        ) {
          const { at, angle, ...fields } =
            key === "courseBlock"
              ? courseBlock.parse(group)
              : key === "runwayEnd"
                ? runwayEnd.parse(group)
                : graduations.parse(group);
          if (key === "courseBlock") {
            reuse("track-tip");
          }
          const plate =
            key === "courseBlock"
              ? "course-block"
              : key === "runwayEnd"
                ? "runway-end"
                : scope === "grid"
                  ? "grid-ticks"
                  : "scale-ticks";
          content.push({
            plate,
            transform: transform(position(at), angle),
            fields,
          });
        } else if (key === "radio") {
          const r = radio.parse(group);
          render(
            scope,
            [
              { text: r.service, at: r.at, size: r.sizes[0], align: "middle" },
              {
                frequency: r.frequency,
                at: offset(r.at, [0, r.spacing]),
                size: r.sizes[1],
                align: "middle",
              },
            ],
            {},
            clip,
          );
        } else if (key === "spot") {
          const s = spot.parse(group);
          render(
            scope,
            [
              { symbol: "spot", at: s.at },
              {
                elevation: s.feet,
                size: s.size,
                at: s.caption,
                align: "middle",
              },
            ],
            {},
            clip,
          );
        } else {
          if (!blocks.has(key)) {
            throw new Error(`Unknown terminal block ${key}`);
          }
          const within = group.window ? name.parse(group.window) : clip;
          if (key === "routeSegment" && group.clearance) {
            const start = position(location.parse(group.from)),
              end = position(location.parse(group.to));
            const leg = legGeometry(start, end);
            const [left, right] = clearance.parse(group.clearance);
            if (left + right >= leg.length) {
              throw new Error(
                `Overlapping clearances on ${group.from} to ${group.to}`,
              );
            }
            render(
              key,
              [
                {
                  via: [leg.at(left), leg.at(leg.length - right)],
                  weight: group.weight,
                  arrow: group.termination,
                },
              ],
              group,
              within,
            );
          }
          if (!group.details && !(key === "routeSegment" && group.clearance)) {
            throw new Error(`Unknown or empty terminal block ${key}`);
          }
          render(
            key,
            z.array(record).parse(group.details ?? []),
            group,
            within,
          );
        }
        continue;
      }
      const region = keys.find((k) => terrainKinds.has(k));
      if (region) {
        const { [region]: outlines, ...rest } = data;
        const property =
          region === "contours" || region === "coastline"
            ? "boundary"
            : "surface";
        render(
          scope,
          [{ ...rest, outlines, [property]: terrainKinds.get(region) }],
          parent,
          clip,
        );
        continue;
      }
      const f = feature.parse(data);
      const attrs: Attr = {};
      const window = f.window ?? clip;
      if (window) {
        if (!Object.hasOwn(chart.windows ?? {}, window)) {
          throw new Error(`Missing map window ${window}`);
        }
        attrs["clip-path"] = `url(#${window})`;
      }
      const put = (kind: string, a: Attr, value?: string) => {
        const item = element(kind, a, value);
        if (attrs["clip-path"] && a.transform) {
          const what = attrs["clip-path"];
          delete item.geometry["clip-path"];
          content.push({
            ...element("group", { "clip-path": what }),
            ...{ children: [item] },
          });
        } else {
          content.push(item);
        }
      };
      if (f.at) {
        attrs.transform = transform(position(f.at), f.angle);
      }
      if (f.nav || f.symbol) {
        const role = f.nav ? resolve(f.nav).type : name.parse(f.symbol);
        if (role === "highest-arrow") {
          put("highest-arrow", {
            ...attrs,
            transform: `${attrs.transform} scale(${f.scale ?? 1})`,
          });
          continue;
        }
        const id = symbols.get(role) ?? `plate-${role}`;
        if (id === "vor-dme-rose") {
          reuse("sym-vor-hex");
        }
        put("symbol", {
          ...attrs,
          href: reuse(id),
          transform:
            (attrs.transform ?? "") + (f.scale ? ` scale(${f.scale})` : ""),
        });
        continue;
      }
      if (f.morse && f.extent && f.at) {
        content.push({ morse: f.morse, at: position(f.at), size: f.extent });
        continue;
      }
      const field = fields.find((k) => f[k] !== undefined);
      if (field) {
        let value = name.parse(f[field]);
        if (field === "field") {
          value = name.parse(parent[value]) + (value === "course" ? "°" : "");
        }
        if (field === "ident") {
          resolve(value);
        }
        attrs.class = [
          f.tone ?? "ink",
          f.bold ||
          ["routeSegment", "fix", "waypoint", "stations", "vor"].includes(scope)
            ? "strong"
            : "",
          f.italic ? "italic" : "",
          f.center ? "center" : "",
        ]
          .filter(Boolean)
          .join(" ");
        if (f.align) {
          attrs["text-anchor"] = f.align;
        }
        if (f.tracking) {
          attrs["letter-spacing"] = f.tracking;
        }
        if (f.fit) {
          attrs.transform += ` scale(${f.fit} 1)`;
        }
        put("terminal-text", { ...attrs, "font-size": f.size ?? 10 }, value);
        continue;
      }
      const surface = f.surface ?? (scope === "buildings" ? "ink" : undefined);
      const boundary = f.boundary ?? (!surface || f.weight ? "ink" : undefined);
      if (surface === "water") {
        reuse("plate-water-dots");
      }
      if (surface === "peak") {
        reuse("peak-tint");
      }
      attrs.class = [
        surface,
        boundary && `${boundary}-edge`,
        f.broken && "broken",
      ]
        .filter(Boolean)
        .join(" ");
      if (boundary) {
        attrs.style = `stroke-width:${f.weight ?? 1}`;
      }
      if (f.arrow) {
        attrs["marker-end"] = `url(${reuse(arrows[f.arrow])})`;
      }
      if (f.runway) {
        attrs["data-runway"] = f.runway;
      }
      if (f.radius !== undefined) {
        put("terminal-zone", {
          ...attrs,
          rx: f.radius,
          ry: f.minor ?? f.radius,
        });
      } else if (f.extent) {
        put("terminal-panel", {
          ...attrs,
          width: f.extent[0],
          height: f.extent[1],
          rx: f.corner ?? 0,
        });
      } else if (f.via || f.outlines) {
        const rings = f.outlines ?? [f.via ?? []];
        put("terminal-boundary", {
          ...attrs,
          d: rings
            .map(
              (ring) =>
                "M" +
                ring.map((v) => pair(position(v))).join(" ") +
                (f.closed ? "Z" : ""),
            )
            .join(""),
        });
      } else {
        throw new Error(`Incomplete ${scope} feature`);
      }
    }
  }
  for (const [k, v] of Object.entries(chart)) {
    if (k in chartSchema.shape) {
      continue;
    }
    if (!sections.has(k)) {
      throw new Error(`Unknown terminal section ${k}`);
    }
    render(k, z.array(record).parse(v));
  }
  const [width, height] = chart.canvas;
  return {
    page: {
      viewBox: `0 0 ${width} ${height}`,
      width: String(width),
      height: String(height),
      class: "jeppesen-chart terminal",
      "data-annex": chart.id,
      "data-icao": chart.airport,
      "data-chart": chart.type,
    },
    title: `${chart.airport} ${chart.index} — ${chart.type.toUpperCase()}`,
    description: "Historical training reproduction. Not for navigation.",
    drawing: [
      { style: ["chart-css-terminal"] },
      {
        draw: "definitions",
        children: [
          ...windows,
          ...Array.from(definitions, (reuse) => ({ reuse })),
        ],
      },
      ...content,
    ],
  };
}

// Glossary expansion and SVG output

const morseLetters = [
  ".-",
  "-...",
  "-.-.",
  "-..",
  ".",
  "..-.",
  "--.",
  "....",
  "..",
  ".---",
  "-.-",
  ".-..",
  "--",
  "-.",
  "---",
  ".--.",
  "--.-",
  ".-.",
  "...",
  "-",
  "..-",
  "...-",
  ".--",
  "-..-",
  "-.--",
  "--..",
];

const chartMorse = (ident: string, width: number) => {
  const letters = Array.from(
    ident,
    (letter) => morseLetters[letter.charCodeAt(0) - 65],
  );
  const pulses = letters.flatMap((letter, index) =>
    Array.from(letter, (sign, i) => ({
      width: sign === "." ? 1 : 3,
      gap: i === 0 && index > 0 ? 3 : 1,
    })),
  );
  const units = pulses.reduce(
    (sum, pulse) => sum + pulse.width + pulse.gap,
    -1,
  );
  const unit = width / units;
  return { pulses, unit };
};

type Builder = ReturnType<typeof create>;

type Drawing = {
  draw: string;
  geometry?: Record<string, string>;
  text?: string;
  tail?: string;
  children?: Entry[];
};
type Morse = { morse: string; at: [number, number]; size: [number, number] };
const plate = z.strictObject({
  plate: z.enum(["course-block", "runway-end", "grid-ticks", "scale-ticks"]),
  transform: z.string(),
  fields: z.record(z.string(), z.union([z.string(), z.number(), z.boolean()])),
});
type Entry =
  | z.infer<typeof plate>
  | Drawing
  | Morse
  | { style: string[] }
  | { reuse: string };

const attributes = z.record(z.string(), z.string());
const entry: z.ZodMiniType<Entry> = z.union([
  plate,
  z.strictObject({
    morse: z.string().check(z.regex(/^[A-Z]+$/)),
    at: z.tuple([z.number(), z.number()]),
    size: z.tuple([
      z.number().check(z.positive()),
      z.number().check(z.positive()),
    ]),
  }),
  z.strictObject({ style: z.array(z.string()) }),
  z.strictObject({ reuse: z.string() }),
  z.strictObject({
    draw: z.string(),
    geometry: z.optional(attributes),
    text: z.optional(z.string()),
    tail: z.optional(z.string()),
    get children() {
      return z.optional(z.array(entry));
    },
  }),
]);

const drawingSchema = z.strictObject({
  page: attributes,
  title: z.optional(z.string()),
  titleId: z.optional(z.string()),
  description: z.optional(z.string()),
  drawing: z.array(entry),
});

const allowedAttribute =
  /^(?:data-[\w-]+|aria-[\w-]+|class|role|id|preserveAspectRatio|clip-path|mask|marker-end|style|d|[cd]?[xy][12]?|r[xy]?|[cd]y|[cd]x|width|height|viewBox|fill|stroke|stroke-width|font-size|letter-spacing|offset|textLength|lengthAdjust|startOffset|markerHeight|markerWidth|markerUnits|orient|refX|refY|patternUnits|patternTransform|maskUnits|dx|dy|stop-color|stop-opacity|text-anchor|points|transform|href)$/;

const setGeometry = (node: Builder, geometry: Record<string, string>) => {
  for (const [key, value] of Object.entries(geometry)) {
    const localLink = /^#[\w.-]+$/.test(value);
    const valid = allowedAttribute.test(key) && (key !== "href" || localLink);
    if (!valid) {
      throw new Error(`Invalid drawing attribute: ${key}`);
    }
    node.att(key, value);
  }
};

const renderChartDrawing = (input: unknown, glossary: Builder) => {
  const chart = drawingSchema.parse(input);
  const elements = new Map<string, { element: Element; builder: Builder }>();
  glossary.each(
    (child) => {
      if (child.node.nodeType !== 1) {
        return;
      }
      const element = child.node as unknown as Element;
      const id = element.getAttribute("id");
      if (id) {
        elements.set(id, { element, builder: child });
      }
    },
    false,
    true,
  );

  const root = create().ele("http://www.w3.org/2000/svg", "svg");
  setGeometry(root, chart.page);
  if (chart.title) {
    const title = root.ele("title").txt(chart.title);
    if (chart.titleId) {
      title.att("id", chart.titleId);
    }
  }
  if (chart.description) {
    root.ele("desc").txt(chart.description);
  }

  // Markers and plate symbols may in turn reference other glossary symbols.
  const included = new Set<string>();
  function include(parent: Builder, id: string) {
    if (included.has(id)) {
      return;
    }
    const source =
      elements.get(`drawing-definition-${id}`)?.builder.first() ??
      elements.get(id)?.builder;
    if (!source) {
      throw new Error(`Unknown glossary definition: ${id}`);
    }
    included.add(id);
    source.each(
      (child) => {
        if (child.node.nodeType !== 1) {
          return;
        }
        const link = asElement(child.node).getAttribute("href");
        if (link?.startsWith("#")) {
          include(parent, link.slice(1));
        }
      },
      false,
      true,
    );
    parent.import(source);
  }

  const append = (parent: Builder, entries: Entry[]) => {
    for (const item of entries) {
      if ("plate" in item) {
        const source = elements.get(`plate-${item.plate}`);
        if (!source) {
          throw new Error(`Missing glossary mark ${item.plate}`);
        }
        parent.import(source.builder);
        const copy = parent
          .last()
          .removeAtt("id")
          .att("transform", item.transform);
        const fields = item.fields;
        if (item.plate.endsWith("-ticks")) {
          const cycle = source.element
            .getAttribute("data-lengths")
            ?.split(" ")
            .map(Number);
          if (!cycle?.length || cycle.some((v) => !Number.isFinite(v))) {
            throw new Error("Missing tick cycle");
          }
          copy.att(
            "d",
            Array.from({ length: Number(fields.count) }, (_, i) => {
              const x = +(i * Number(fields.spacing)).toFixed(4);
              const y =
                cycle[(i + Number(fields.phase)) % cycle.length] *
                Number(fields.direction);
              return `M${x} 0v${y}`;
            }).join(""),
          );
        } else {
          const size = Number(fields.size),
            sign = fields.direction === "left" ? -1 : 1;
          if (item.plate === "course-block") {
            copy.att("font-size", String(size));
          }
          copy.each(
            (child) => {
              if (child.node.nodeType !== 1) {
                return;
              }
              const el = asElement(child.node);
              const field =
                el.getAttribute("data-field") ?? el.getAttribute("data-part");
              if (!field) {
                return;
              }
              if (field === "arrow") {
                child.att(
                  "transform",
                  `translate(${sign * 2.34 * size} 0) scale(${(sign * size) / 11} ${size / 11})`,
                );
                return;
              }
              if (!(field in fields)) {
                throw new Error(`Missing plate field ${field}`);
              }
              el.textContent = String(fields[field]);
              if (field === "category") {
                child.att({
                  "text-anchor": fields.stacked
                    ? "middle"
                    : sign > 0
                      ? "end"
                      : "start",
                  x: fields.stacked ? 0 : -sign * 1.22 * size,
                  y: (fields.stacked ? -0.59 : 0.32) * size,
                  "font-size": size * 0.77,
                });
              }
            },
            false,
            false,
          );
        }
        continue;
      }
      if ("morse" in item) {
        const [x, y] = item.at;
        const [width, height] = item.size;
        const { pulses, unit } = chartMorse(item.morse, width);
        const commands: string[] = [];
        pulses.reduce((end, pulse) => {
          const start = end + pulse.gap * unit;
          const length = pulse.width * unit;
          commands.push(
            `M${+start.toFixed(3)} 0h${+length.toFixed(3)}v1h-${+length.toFixed(3)}Z`,
          );
          return start + length;
        }, -unit);
        append(parent, [
          {
            draw: "enroute-morse",
            geometry: {
              d: commands.join(""),
              "data-morse": item.morse,
              transform: `translate(${x} ${y}) scale(1 ${height})`,
            },
          },
        ]);
        continue;
      }
      if ("style" in item) {
        const rules = item.style.map((id) => {
          const rule = elements.get(id)?.element.textContent;
          if (!id.startsWith("chart-css-") || !rule) {
            throw new Error(`Unknown glossary style: ${id}`);
          }
          return rule;
        });
        parent.ele("style").txt(rules.join("\n"));
        continue;
      }

      if ("reuse" in item) {
        include(parent, item.reuse);
        continue;
      }

      const template = elements.get(`drawing-${item.draw}`)?.element;
      if (!template) {
        throw new Error(`Unknown drawing: ${item.draw}`);
      }
      const node = parent.ele(template.localName);
      for (const attr of Array.from(template.attributes)) {
        if (attr.name !== "id") {
          node.att(attr.name, attr.value);
        }
      }
      if (item.geometry) {
        setGeometry(node, item.geometry);
      }
      if (item.text) {
        node.txt(item.text);
      }
      if (item.children) {
        append(node, item.children);
      }
      if (item.tail) {
        parent.txt(item.tail);
      }
    }
  };

  append(root, chart.drawing);
  const xml = root.end({ headless: true });
  const formatted = xml.replace(
    /<(text|style)\b[^>]*>[\s\S]*?<\/\1>|(?<=>)(?=<)/g,
    (match) => match || "\n",
  );
  return `${formatted}\n`;
};

type XmlNode = ReturnType<typeof create>["node"];
type XmlDocument = NonNullable<XmlNode["ownerDocument"]>;
const asElement = (node: XmlNode) =>
  node as NonNullable<XmlDocument["documentElement"]>;

const renderChart = async (input: string, output: string) => {
  const glossaryPath = new URL(
    "../../public/images/jeppesen/glossary.svg",
    import.meta.url,
  );
  const [yaml, glossary] = await Promise.all([
    readFile(input, "utf8"),
    readFile(glossaryPath, "utf8"),
  ]);
  const inputData: unknown = parse(yaml);
  if (!inputData || typeof inputData !== "object" || !("type" in inputData)) {
    throw new Error("A chart type is required");
  }
  const glossaryRoot = create(glossary).root();
  let compiled: unknown;
  if (inputData.type === "vfr") {
    compiled = compileVfr(inputData);
  } else if (inputData.type === "enr") {
    const rules = glossaryRoot.find(
      (node) =>
        node.node.nodeType === 1 &&
        asElement(node.node).getAttribute("id") === "enr-rules",
      false,
      true,
    );
    if (!rules) {
      throw new Error("Missing enroute glossary rules");
    }
    compiled = compileEnroute(inputData, (key) =>
      positive.parse(Number(asElement(rules.node).getAttribute(`data-${key}`))),
    );
  } else {
    compiled = compileTerminal(inputData);
  }
  await writeFile(output, renderChartDrawing(compiled, glossaryRoot));
};

const args = process.argv.slice(2);
if (args.length === 1 && args[0] === "--test") {
  function chart(name: string) {
    return parse(
      readFileSync(
        new URL(
          `../../content/question-bank-atpl-a/chart-blueprints/${name}.yaml`,
          import.meta.url,
        ),
        "utf8",
      ),
    );
  }
  test("west and south are signed and the origin is fixed", () => {
    assert.deepEqual(degrees("S34.1 W1.2"), [-34.1, -1.2]);
    assert.throws(() => degrees("N91 E0"));
    const project = projection({
      origin: "N0 W179",
      at: [40, 50],
      north: [0, -10],
      east: [10, 0],
    });
    assert.deepEqual(project(0, -179), [40, 50]);
    assert.deepEqual(project(1, 179), [20, 40]);
  });
  test("Alicante routes share a single junction and reject unresolved endpoints", () => {
    const c = chart("terminal-leal-19-1-vfr-area");
    const legs = () => {
      const group = compileVfr(c).drawing.find(
        (item) => "draw" in item && item.draw === "group",
      );
      assert.ok(group && "children" in group && group.children);
      return group.children.filter(
        (item) => "draw" in item && item.draw === "vfr-route",
      );
    };
    const original = legs();
    c.waypoints.JUNCTION = "N38.22 W0.61";
    const moved = legs();
    assert.equal(
      original.filter(
        (item, i) => JSON.stringify(item) !== JSON.stringify(moved[i]),
      ).length,
      3,
    );
    delete c.waypoints.JUNCTION;
    assert.throws(() => legs(), /Unknown VFR point/);
  });
  test("Nantes insets retain the published coordinates and departure note", () => {
    const c = chart("terminal-lfrs-19-1-vfr-area");
    const output = JSON.stringify(compileVfr(c));
    assert.match(output, /N46 50\.8/);
    assert.match(output, /W001 52\.9/);
    assert.match(output, /W001 27\.0/);
    assert.match(output, /016°\/17 NTS/);
    assert.match(output, /ARR 1500′ \/ DEP 1000′/);
  });
  test("Nantes keeps the curved airspace separate from the power lines", () => {
    const c = chart("terminal-lfrs-19-1-vfr-area");
    const group = compileVfr(c).drawing.find(
      (item) => "draw" in item && item.draw === "group",
    );
    assert.ok(group && "children" in group && group.children);
    const paths = group.children.flatMap((item) => {
      if (!("draw" in item) || item.draw !== "vfr-tma") return [];
      assert.ok("d" in item.geometry);
      return item.geometry.d;
    });
    assert.equal(paths.length, 4);
    assert.ok(paths.some((d) => d.includes("A381 381 0 1 1")));
    assert.ok(paths.some((d) => d.includes("A40.5 40.5 0 1 1")));
    assert.ok(
      group.children.some((item) => "draw" in item && item.draw === "vfr-wire"),
    );
    const boundary = c.boundaries.find(
      (item: { type: string }) => item.type === "tma" && "arcs" in item,
    );
    boundary.arcs[0].radius = 1;
    assert.throws(() => compileVfr(c), /Radius too small/);
  });
  test("enroute rejects unresolved navigation points and stale offsets", () => {
    const c = {
      type: "enr",
      id: "TEST",
      title: "Test",
      canvas: [240, 240],
      frame: [0, 0, 240, 240],
      projection: {
        origin: "N0 E0",
        at: [100, 100],
        east: [10, 0],
        north: [0, -10],
      },
      fixes: { A: "N0 W9", B: "N0 E10" },
      connections: [["A", "B"]],
    };
    compileEnroute(c, () => 8);
    assert.throws(
      () =>
        compileEnroute(
          { ...c, deconfliction: { "MISSING.label": { offset: [0, 1] } } },
          () => 8,
        ),
      /Unknown deconfliction/,
    );
    assert.throws(
      () => compileEnroute({ ...c, fixes: { A: c.fixes.A } }, () => 8),
      /Unknown navigation point/,
    );
  });

  test("Radio panels cut crossing routes without shifting their endpoints", () => {
    const c = {
      type: "enr",
      id: "TEST",
      title: "Test",
      canvas: [240, 240],
      frame: [0, 0, 240, 240],
      projection: {
        origin: "N0 E0",
        at: [100, 100],
        east: [10, 0],
        north: [0, -10],
      },
      fixes: { A: "N0 W9", B: "N0 E10", C: "N4 E0" },
      connections: [["A", "B"]],
      communications: [
        {
          at: "N0 E0",
          service: "TEST",
          channels: ["123.45"],
          remarks: [],
          pointsTo: "C",
        },
      ],
    };
    const render = () => JSON.stringify(compileEnroute(c, () => 1).drawing);
    const drawing = render();
    assert.match(drawing, /"draw":"enr-comm"/);
    assert.match(drawing, /"draw":"enr-leader-tip"/);
    assert.match(drawing, /M15.5,100 79,100M121,100 194.5,100/);
    c.communications[0].pointsTo = "UNKNOWN";
    assert.throws(render, /Unknown navigation point/);
  });
  test("A station leader meets the edge of a rotated transparent panel", () => {
    const angle = 30;
    const c = {
      type: "enr",
      id: "TEST",
      title: "Test",
      canvas: [240, 240],
      frame: [0, 0, 240, 240],
      projection: {
        origin: "N0 E0",
        at: [100, 100],
        east: [10, 0],
        north: [0, -10],
      },
      fixes: {},
      stations: {
        ABC: {
          type: "vor-dme",
          name: "TEST",
          at: "N0 E0",
          frequency: "110",
          angle,
        },
      },
      deconfliction: { "ABC.box": { offset: [60, 0] } },
    };
    const drawing = JSON.stringify(compileEnroute(c, () => 8).drawing);
    const points = JSON.parse(
      drawing.match(/"draw":"area-3","geometry":(\{[^}]+\})/)?.[1] ?? "{}",
    ).points;
    const base = points.split(" ").slice(1);
    assert.equal(base.length, 2);
    for (const point of base) {
      const [x, y] = point.split(",").map(Number);
      const localY =
        (y - 100) * Math.cos(angle * rad) - (x - 160) * Math.sin(angle * rad);
      assert.ok(Math.abs(localY - 11) < 0.01);
    }
  });
  test("Layout revisits conflicts with later labels without moving a fixed point", () => {
    const layout = new Layout([0, 0, 100, 100]);
    const node: Point = [35, 40];
    const label = layout.reserve([35, 40], 25, 7, 32);
    layout.reserve(node, 10, 10);
    const adjusted = layout.refine(
      label,
      [
        [35, 40],
        [50, 65],
      ],
      true,
    );
    assert.deepEqual(adjusted.center, [50, 65]);
    assert.deepEqual(node, [35, 40]);
    assert.equal(layout.refine(adjusted, [[40, 40]], true), adjusted);
  });

  test("each vector chart has one standalone SVG with resolved glossary references", () => {
    const bank = new URL(
      "../../content/question-bank-atpl-a/",
      import.meta.url,
    );
    const ids = new Set<string>();
    const aliases = new Set<string>();
    const metadata = parse(
      readFileSync(new URL("metadata.yaml", bank), "utf8"),
    );
    for (const file of readdirSync(new URL("chart-blueprints/", bank)).filter(
      (file) => file.endsWith(".yaml"),
    )) {
      const yaml = readFileSync(
        new URL(`chart-blueprints/${file}`, bank),
        "utf8",
      );
      assert.doesNotMatch(
        yaml,
        /(?:^|[{,\s])(?:draw|drawing|geometry|layers|reuse|href|transform)\s*:/m,
        file,
      );
      const c = chart(file.slice(0, -5));
      assert.ok(c.type && c.id && !ids.has(c.id), file);
      ids.add(c.id);
      for (const alias of chartAliases.parse(c.aliases)) {
        assert.ok(!aliases.has(alias), `Duplicate chart alias ${alias}`);
        aliases.add(alias);
      }
      const annex = metadata.annexes.find((a: { id: string }) => a.id === c.id);
      assert.ok(annex, `Missing metadata for ${c.id}`);
      assert.equal(annex.format, "svg", file);
      assert.deepEqual([annex.width, annex.height], c.canvas, file);
      const svg = readFileSync(new URL(`annexes/${c.id}.svg`, bank), "utf8");
      assert.ok(svg.includes(`data-annex="${c.id}"`), file);
      assert.doesNotMatch(svg, /<image\b|\bNaN\b|\bInfinity\b/);
      const defs = Array.from(svg.matchAll(/\sid="([^"]+)"/g), (m) => m[1]);
      const unique = new Set(defs);
      assert.equal(unique.size, defs.length, file);
      for (const [, link, paint] of svg
        .replace(/<style>[\s\S]*?<\/style>/g, "")
        .matchAll(/href="#([^"]+)"|url\(#([^)]+)\)/g)) {
        assert.ok(
          unique.has(link ?? paint),
          `${file} missing ${link ?? paint}`,
        );
      }
    }
  });

  test("terminal legs follow the named anchors, clip clearances and reject missing points", () => {
    const c = {
      type: "star",
      id: "TEST",
      airport: "TEST",
      index: "10-2",
      canvas: [110, 110],
      fixes: {
        A: { at: [0, 0], type: "rnav" },
        B: { at: [100, 0], type: "rnav" },
      },
      routes: [
        {
          routeSegment: {
            from: "A",
            to: "B",
            clearance: [5, 9],
            termination: "track",
          },
        },
      ],
    };
    const draw = () => JSON.stringify(compileTerminal(c));
    assert.match(draw(), /M5,0 91,0/);
    c.fixes.B.at = [0, 100];
    assert.match(draw(), /M0,5 0,91/);
    c.fixes.B.at = [0, 10];
    assert.throws(draw, /Overlapping/);
    c.routes[0].routeSegment.to = "C";
    assert.throws(draw, /Unknown terminal point/);
  });

  test("label layout considers rotated extents and counts each obstacle once", () => {
    const layout = new Layout([0, 0, 500, 500]);
    assert.deepEqual(
      layout.place(
        [
          [200, 10],
          [6, 140],
        ],
        84,
        10,
        90,
      ),
      [6, 140],
    );
    layout.reserve([128, 200], 128, 40);
    layout.reserve([350, 210], 4, 4);
    assert.deepEqual(
      layout.place(
        [
          [128, 200],
          [350, 210],
        ],
        110,
        14,
      ),
      [128, 200],
    );
    layout.track([190, 400], 60000, 0);
    assert.deepEqual(
      layout.place(
        [
          [200, 400],
          [200, 420],
        ],
        40,
        8,
        0,
        true,
      ),
      [200, 420],
    );
  });

  test("optional labels cannot cross the frame or cover an occupied mark", () => {
    const layout = new Layout([0, 0, 100, 100]);
    layout.reserve([50, 50], 24, 4, 45);
    assert.equal(
      layout.tryPlace(
        [
          [3, 5],
          [56, 56],
        ],
        20,
        4,
        90,
      ),
      undefined,
    );
    // A failed attempt leaves the next label free to use the same anchor.
    assert.deepEqual(layout.tryPlace([[3, 5]], 4, 4), [3, 5]);
    assert.deepEqual(
      layout.tryPlace(
        [
          [3, 5],
          [90, 90],
        ],
        4,
        4,
      ),
      [90, 90],
    );
  });

  test("a mandatory panel yields to a station before a secondary landmark", () => {
    const layout = new Layout([0, 0, 100, 100]);
    layout.reserve([25, 50], 6, 6);
    layout.reserve([75, 50], 6, 6, 0, 0.12);
    const candidates: [number, number][] = [
      [25, 50],
      [75, 50],
    ];
    assert.equal(layout.tryPlace(candidates, 10, 10), undefined);
    assert.deepEqual(layout.place(candidates, 10, 10), [75, 50]);
  });
} else if (/\.ya?ml$/i.test(args[0] ?? "")) {
  if (args.length !== 2 || !/\.svg$/i.test(args[1])) {
    throw new Error(
      "Usage: node src/slop/render-chart-blueprint.ts chart.yaml output.svg",
    );
  }
  await renderChart(args[0], args[1]);
} else {
  const bank = join(import.meta.dirname, "../../content/question-bank-atpl-a");
  const sources = join(bank, "chart-blueprints");
  const aliases = new Map<string, string>();
  const groups = {
    elo: new Set<string>(),
    ehi: new Set<string>(),
    terminal: new Set<string>(),
  };
  const charts = new Map<string, string>();
  for (const file of (await readdir(sources)).sort()) {
    if (!file.endsWith(".yaml")) {
      continue;
    }
    const {
      id,
      type,
      aliases: codes,
    } = parse(await readFile(join(sources, file), "utf8"));
    if (
      typeof id !== "string" ||
      !/^chart-[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id) ||
      charts.has(id)
    ) {
      throw new Error(`Invalid or duplicate chart ID in ${file}`);
    }
    const group = file.startsWith("enr-elo-")
      ? "elo"
      : file.startsWith("enr-ehi-")
        ? "ehi"
        : "terminal";
    if ((group === "elo" || group === "ehi") !== (type === "enr")) {
      throw new Error(`Incorrect chart family: ${file}`);
    }
    for (const code of chartAliases.parse(codes)) {
      if (aliases.has(code)) {
        throw new Error(`Duplicate chart alias ${code} in ${file}`);
      }
      aliases.set(code, id);
    }
    charts.set(id, file);
    groups[group].add(id);
  }

  const check = args.includes("--check");
  const requested = args.filter((arg) => arg !== "--check");
  const outputs = new Set<string>();
  for (const arg of requested.length ? requested : ["elo", "ehi", "terminal"]) {
    if (arg === "elo" || arg === "ehi" || arg === "terminal") {
      for (const name of groups[arg]) {
        outputs.add(name);
      }
      continue;
    }
    const id = aliases.get(arg.toUpperCase()) ?? arg.toLowerCase();
    if (!charts.has(id)) {
      throw new Error(`Unknown chart: ${arg}`);
    }
    if (id !== arg) console.log(arg, "→", id);
    outputs.add(id);
  }
  const temp = await mkdtemp(join(tmpdir(), "charts-"));
  try {
    for (const id of outputs) {
      const file = join(temp, `${id}.svg`);
      const source = charts.get(id);
      if (!source) {
        throw new Error(`Missing blueprint for ${id}`);
      }
      await renderChart(join(sources, source), file);
      if (check) {
        const target = join(bank, "annexes", `${id}.svg`);
        if (!(await readFile(file)).equals(await readFile(target))) {
          console.error(id, "needs regeneration");
          process.exitCode = 1;
        }
      }
    }
    if (!check) {
      for (const id of outputs) {
        await copyFile(
          join(temp, `${id}.svg`),
          join(bank, "annexes", `${id}.svg`),
        );
      }
    }
    if (outputs.size) {
      console.log(
        check ? "Checked" : "Rendered",
        outputs.size,
        "charts",
        [...outputs].join(" "),
      );
    }
  } finally {
    await rm(temp, { recursive: true, force: true });
  }
}
