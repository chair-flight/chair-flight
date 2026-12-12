import { z } from "zod/mini";
import { Layout, offset, pair, round } from "./enroute-layout.ts";
import {
  coordinate,
  degrees,
  type Point,
  projection,
  projectionSchema,
} from "./enroute-model.ts";

const num = z.number(),
  name = z.string().check(z.minLength(1)),
  positive = num.check(z.positive());
const at = { at: coordinate };
const paths = z.array(z.array(coordinate).check(z.minLength(2)));
const heights = z.array(z.strictObject({ ...at, feet: positive }));
const schema = z.strictObject({
  type: z.literal("sectional"),
  id: name,
  title: name,
  canvas: z.tuple([positive, positive]),
  projection: projectionSchema,
  terrain: z.strictObject({
    names: z.optional(
      z.array(
        z.strictObject({
          ...at,
          kind: z.enum(["river", "road", "range"]),
          text: name,
          angle: num,
        }),
      ),
    ),
    woodland: paths,
    ridges: z.optional(paths),
    builtUp: paths,
    lakes: z.optional(paths),
    rivers: paths,
    motorways: paths,
    roads: paths,
    railways: paths,
  }),
  airports: z.record(
    name,
    z.strictObject({
      ...at,
      name,
      kind: z.enum(["paved", "grass", "glider", "military"]),
      runway: num,
      elevation: z.optional(num),
      length: z.optional(positive),
      radio: z.optional(name),
      atis: z.optional(name),
    }),
  ),
  towns: z.array(z.strictObject({ ...at, name })),
  stations: z._default(
    z.record(
      name,
      z.strictObject({
        ...at,
        name,
        kind: z.enum(["vor", "vor-dme", "ndb"]),
        frequency: name,
        ident: z.optional(name),
      }),
    ),
    {},
  ),
  obstacles: heights,
  spots: heights,
  maximumElevations: heights,
  airspace: z.array(
    z.strictObject({
      kind: z.enum([
        "sector",
        "zone",
        "control",
        "border",
        "variation",
        "aerodrome",
        "restricted",
        "information",
      ]),
      via: z.array(coordinate).check(z.minLength(2)),
      labels: z.optional(
        z.array(z.strictObject({ ...at, text: name, angle: num })),
      ),
    }),
  ),
  reportingPoints: z.record(name, coordinate),
});
type Attr = Record<string, string | number>;
function node(draw: string, attrs: Attr, text?: string) {
  return {
    draw,
    geometry: Object.fromEntries(
      Object.entries(attrs).map(([k, v]) => [k, String(v)]),
    ),
    text,
  };
}
type Item = ReturnType<typeof node>;
const move = (p: Point, angle = 0) =>
  `translate(${pair(p)})${angle ? ` rotate(${round(angle)})` : ""}`;
const line = (points: Point[]) => `M${points.map(pair).join(" ")}`;
export function compileSectional(input: unknown) {
  const c = schema.parse(input);
  const [w, h] = c.canvas;
  const project = projection(c.projection);
  const geo = (p: string) => project(...degrees(p));
  const definitions = new Set<string>();
  const background: Item[] = [],
    symbols: Item[] = [],
    names: Item[] = [];
  const layout = new Layout([12, 12, w - 12, h - 12]);
  const mark = (at: Point, id: string, r: number, angle = 0, scale = 1) => {
    definitions.add(id);
    symbols.push(
      node("symbol", {
        href: `#${id}`,
        transform: move(at, angle) + (scale === 1 ? "" : ` scale(${scale})`),
      }),
    );
    if (r) {
      layout.reserve(at, r * 2, r * 2);
    }
  };
  const path = (style: string, d: string, area = false) => {
    if (d) {
      background.push(
        node(area ? "section-region" : "section-line", { class: style, d }),
      );
    }
  };
  const label = (at: Point, text: string, style: string, angle = 0) =>
    names.push(
      node("section-name", { class: style, transform: move(at, angle) }, text),
    );
  const p = c.terrain;
  for (const role of [
    "woodland",
    "ridges",
    "lakes",
    "rivers",
    "builtUp",
    "roads",
    "motorways",
    "railways",
  ] as const) {
    const area = ["woodland", "ridges", "lakes", "builtUp"].includes(role);
    const d = (p[role] ?? [])
      .map((r) => line(r.map(geo)) + (area ? "Z" : ""))
      .join("");
    path(role, d, area);
    if (role === "motorways") {
      path("median", d);
    }
    if (role === "railways") {
      path("railTies", d);
    }
  }
  for (const a of c.airspace) {
    const d = line(a.via.map(geo));
    if (["sector", "border", "control"].includes(a.kind)) {
      path(`${a.kind}Band`, d);
    }
    path(a.kind, d);
  }
  // Trace parallels and meridians through the projection. Tick spacing is one minute.
  const [lat, lon] = degrees(c.projection.origin);
  const span = Math.ceil(
    Math.hypot(w, h) /
      Math.min(
        Math.hypot(...c.projection.east),
        Math.hypot(...c.projection.north),
      ),
  );
  if (!Number.isFinite(span) || span > 10) {
    throw new Error("Invalid sectional scale");
  }
  const parallels: string[] = [],
    ticks: string[] = [];
  const dms = (v: number, isLat: boolean) =>
    `${(isLat ? (v < 0 ? "S" : "N") : v < 0 ? "W" : "E") + String(Math.floor(Math.abs(v))).padStart(isLat ? 2 : 3, "0")}°${v % 1 ? "30" : "00"}′`;
  const around = (v: number) =>
    Array.from(
      { length: span * 4 + 1 },
      (_, i) => Math.floor(v * 2) / 2 - span + i / 2,
    );
  for (const a of around(lat)) {
    for (const b of around(lon)) {
      const q = project(a, b);
      if (q[0] < -w || q[0] > 2 * w || q[1] < -h || q[1] > 2 * h) {
        continue;
      }
      if (q[0] > 11 && q[0] < w - 11 && q[1] > 11 && q[1] < h - 11) {
        mark(q, "sec-graticule", 7);
        for (const [location, value, rotation] of [
          [
            offset(q, [
              q[0] + 37 < w - 12 ? 20 : -20,
              q[1] + 13 < h - 12 ? 10 : -10,
            ]),
            dms(a, true),
            0,
          ],
          [
            offset(q, [q[0] > 23 ? -7 : 7, q[1] > 52 ? -23 : 23]),
            dms(b, false),
            -90,
          ],
        ] as const) {
          layout.reserve(location, 32, 8, rotation);
          label(location, value, "gridLabel", rotation);
        }
      }
      for (const north of [true, false]) {
        const segment: Point[] = [];
        for (let i = 0; i <= 30; i++) {
          const here = project(
            a + (north ? i / 60 : 0),
            b + (north ? 0 : i / 60),
          );
          segment.push(here);
          if (
            !i ||
            i === 30 ||
            here[0] < 0 ||
            here[1] < 0 ||
            here[0] > w ||
            here[1] > h
          ) {
            continue;
          }
          const length = i % 5 ? 2.3 : 5;
          ticks.push(
            line([here, offset(here, north ? [length, 0] : [0, -length])]),
          );
        }
        if (segment.some(([x, y]) => x >= 0 && y >= 0 && x <= w && y <= h)) {
          parallels.push(line(segment.filter((_, i) => !(i % 5))));
        }
      }
    }
  }
  path("graticule", parallels.join(""));
  path("minutes", ticks.join(""));
  for (const a of Object.values(c.stations)) {
    mark(
      geo(a.at),
      a.kind === "vor-dme"
        ? "sec-rose"
        : a.kind === "ndb"
          ? "sym-ndb"
          : "sec-vor",
      a.kind === "vor-dme" ? 10 : 6,
      0,
      a.kind === "ndb" ? 0.43 : 1,
    );
  }
  for (const a of Object.values(c.airports)) {
    mark(geo(a.at), `sec-${a.kind}`, 7, a.runway);
  }
  for (const a of c.obstacles) {
    const at = geo(a.at);
    mark(at, "sec-mast", 0);
    layout.reserve(offset(at, [0, -4]), 9, 13);
  }
  for (const at of Object.values(c.reportingPoints)) {
    mark(geo(at), "sec-point", 4);
  }
  for (const a of c.towns) {
    mark(geo(a.at), "sec-town", 2);
  }
  for (const spot of c.spots) {
    mark(geo(spot.at), "sec-spot", 1);
  }
  function caption(
    q: Point,
    lines: string[],
    style: string,
    gap: number,
    leading = 7,
  ) {
    const width =
        Math.max(...lines.map((s) => s.length)) *
          (style === "town" ? 2.9 : 3.47) +
        2,
      height = lines.length * leading;
    const dx = gap + width / 2,
      dy = gap + height / 2;
    const candidates: Point[] = [
      [0, dy],
      [0, -dy],
      [dx, 0],
      [-dx, 0],
      [dx, dy],
      [-dx, -dy],
      [dx, -dy],
      [-dx, dy],
    ];
    const center = layout.place(
      candidates.map((v) => offset(q, v)),
      width,
      height,
    );
    lines.forEach((s, i) => {
      label(
        offset(center, [0, leading * (i - (lines.length - 1) / 2) + 2]),
        s,
        style,
      );
    });
  }
  for (const a of c.airspace) {
    for (const l of a.labels ?? []) {
      const q = geo(l.at),
        width = l.text.length * 3.48 + 6;
      const red = ["sector", "restricted", "zone"].includes(a.kind);
      const p = layout.place(
        [0, 8, -8, 16, -16].map((y) =>
          offset(q, [
            -Math.sin((l.angle * Math.PI) / 180) * y,
            Math.cos((l.angle * Math.PI) / 180) * y,
          ]),
        ),
        width,
        9.5,
        l.angle,
      );
      names.push(
        node("section-caption", {
          x: round(-width / 2),
          y: -5,
          width: round(width),
          height: 10,
          transform: move(p, l.angle),
        }),
      );
      label(
        offset(p, [
          -2.2 * Math.sin((l.angle * Math.PI) / 180),
          2.2 * Math.cos((l.angle * Math.PI) / 180),
        ]),
        l.text,
        a.kind === "information" ? "infoLabel" : red ? "redLabel" : "label",
        l.angle,
      );
    }
  }
  for (const [id, a] of Object.entries(c.stations)) {
    caption(
      geo(a.at),
      [a.name.toUpperCase(), `${a.frequency} ${a.ident ?? id}`],
      "beacon",
      11,
    );
  }
  for (const [id, a] of Object.entries(c.airports)) {
    const lines = [id, a.name];
    const info = [a.elevation, a.length && `${a.length}m`]
      .filter(Boolean)
      .join("  ");
    if (info) {
      lines.push(info);
    }
    if (a.radio) {
      lines.push(a.radio);
    }
    if (a.atis) lines.push(`ATIS ${a.atis}`);
    caption(geo(a.at), lines, "airfield", 7.5);
  }
  for (const a of c.obstacles) {
    caption(geo(a.at), [String(a.feet)], "level", 5);
  }
  for (const [id, at] of Object.entries(c.reportingPoints)) {
    caption(geo(at), [id], "report", 5);
  }
  for (const a of c.maximumElevations) {
    const q = geo(a.at),
      p = layout.place(
        [
          [0, 0],
          [15, 0],
          [-15, 0],
          [0, 16],
          [0, -16],
        ].map(([x, y]) => offset(q, [x, y])),
        34,
        19,
      );
    label(offset(p, [-3, 6]), String(Math.floor(a.feet / 1000)), "maximum");
    label(
      offset(p, [a.feet >= 10000 ? 13 : 8, 8]),
      String(Math.floor(a.feet / 100) % 10),
      "sublevel",
    );
  }
  for (const a of c.towns) {
    caption(geo(a.at), [a.name.toUpperCase()], "town", 3, 6);
  }
  for (const feature of p.names ?? []) {
    const { angle, text, kind } = feature;
    const theta = (angle * Math.PI) / 180;
    const q = geo(feature.at);
    const step: Point = [-Math.sin(theta), Math.cos(theta)];
    const center = layout.place(
      [0, -6, 6, -12, 12].map((d) => offset(q, [step[0] * d, step[1] * d])),
      text.length * (kind === "range" ? 5 : 3.8) + 2,
      9,
      angle,
    );
    label(offset(center, [2 * step[0], 2 * step[1]]), text, kind, angle);
  }
  for (const a of c.spots) {
    const p = geo(a.at);

    caption(p, [String(a.feet)], "level", 2);
  }
  return {
    page: {
      viewBox: `0 0 ${w} ${h}`,
      width: String(w),
      height: String(h),
      class: "jeppesen-chart sectional",
      "data-annex": c.id,
    },
    title: c.title,
    description: "Historical study reproduction. Not for navigation.",
    drawing: [
      { style: ["chart-css-sectional"] },
      {
        draw: "definitions",
        children: [
          ...Array.from(definitions, (reuse) => ({ reuse })),
          {
            draw: "clip",
            geometry: { id: "map" },
            children: [
              node("section-paper", {
                x: 9,
                y: 9,
                width: w - 18,
                height: h - 18,
              }),
            ],
          },
        ],
      },
      node("section-paper", { width: w, height: h }),
      {
        draw: "group",
        geometry: { "clip-path": "url(#map)" },
        children: [...background, ...symbols, ...names],
      },
      node("section-frame", { x: 9, y: 9, width: w - 18, height: h - 18 }),
      node(
        "section-name",
        { class: "mapNote", x: w / 2, y: h - 1.6 },
        `${c.title}   /   NOT FOR NAVIGATION`,
      ),
    ],
  };
}
