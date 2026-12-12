import { z } from "zod/mini";
import { legGeometry, offset, pair, round } from "./enroute-layout.ts";
import {
  coordinate,
  degrees,
  type Point,
  projection,
  projectionSchema,
} from "./enroute-model.ts";

const str = z.string().check(z.minLength(1)),
  num = z.number(),
  pairSchema = z.tuple([num, num]);
const line = z.array(coordinate).check(z.minLength(2));
const kinds = ["coast", "lake", "urban", "river", "stream", "road"] as const;
const chartSchema = z.strictObject({
  type: z.literal("vfr"),
  id: str,
  airport: str,
  location: str,
  index: str,
  date: str,
  scale: str,
  canvas: pairSchema,
  frame: z.tuple([num, num, num, num]),
  projection: projectionSchema,
  information: z.array(str),
  communications: z.array(z.tuple([str, str])),
  terrain: z.partialRecord(z.enum(kinds), z.array(line)),
  places: z.array(
    z.strictObject({
      at: coordinate,
      name: str,
      water: z.optional(z.boolean()),
    }),
  ),
  elevations: z.array(
    z.strictObject({
      at: coordinate,
      feet: num,
      obstacle: z.optional(z.boolean()),
    }),
  ),
  boundaries: z.array(
    z.strictObject({
      type: z.enum([
        "ctr",
        "atz",
        "tma",
        "restricted",
        "corridor",
        "limit",
        "failure",
      ]),
      via: line,
    }),
  ),
  airspace: z.array(z.strictObject({ at: coordinate, limits: z.array(str) })),
  notes: z.array(
    z.strictObject({
      at: coordinate,
      lines: z.array(str),
      emphasis: z.optional(z.boolean()),
    }),
  ),
  waypoints: z.optional(z.record(str, coordinate)),
  fixes: z.record(
    str,
    z.strictObject({
      ident: z.optional(str),
      inset: z.optional(coordinate),
      at: coordinate,
      reporting: z.enum(["compulsory", "request", "hold"]),
      landmark: z.optional(str),
      radial: z.optional(str),
      coordinates: z.optional(z.boolean()),
    }),
  ),
  stations: z.record(
    str,
    z.strictObject({
      at: coordinate,
      type: z.enum(["ndb", "vor-dme"]),
      frequency: str,
    }),
  ),
  runway: z.tuple([coordinate, coordinate]),
  routes: z.array(
    z.strictObject({
      via: z.array(str).check(z.minLength(2)),
      advisory: z.optional(z.boolean()),
      direction: z.enum(["inbound", "both", "outbound", "none"]),
      name: z.optional(str),
      courses: z.optional(z.array(num)),
      segment: z.optional(z.int()),
    }),
  ),
  annotations: z.array(
    z.strictObject({
      at: coordinate,
      text: str,
      angle: z.optional(num),
      zone: z.optional(z.boolean()),
    }),
  ),
  deconfliction: z.record(str, pairSchema),
});
function minutes(n: number, lat: boolean) {
  const m = Math.round(Math.abs(n) * 600);
  return `${(lat ? (n < 0 ? "S" : "N") : n < 0 ? "W" : "E") + String(Math.floor(m / 600)).padStart(lat ? 2 : 3, "0")} ${((m % 600) / 10).toFixed(1).padStart(4, "0")}`;
}
export function compileVfr(input: unknown) {
  const c = chartSchema.parse(input);
  const [width, height] = c.canvas,
    [l, t, r, b] = c.frame;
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
  const map: ReturnType<typeof element>[] = [],
    page: typeof map = [];
  let target = map;
  const path = (type: string, points: Point[]) =>
    target.push(
      element(`vfr-${type}`, { d: `M${points.map(pair).join(" ")}` }),
    );
  const mark = (name: string, p: Point, angle = 0, scale = 1) => {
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
    size = 13,
    role = "major",
    angle = 0,
  ) =>
    target.push(
      element(
        "enr-label",
        {
          transform: `translate(${pair(p)}) rotate(${round(angle)})`,
          "font-size": size,
          class: role,
        },
        value,
      ),
    );
  function panel(
    [x, y]: Point,
    lines: string[],
    size: number,
    zone = false,
    w = Math.max(...lines.map((s) => s.length)) * size * 0.62 + 12,
  ) {
    const step = size + 3,
      h = lines.length * step + 6;
    target.push(
      element(zone ? "vfr-airspace" : "vfr-panel", {
        x: x - w / 2,
        y: y - h / 2,
        width: w,
        height: h,
      }),
    );
    lines.forEach((s, i) => {
      text(
        [x, y + (i - (lines.length - 1) / 2) * step],
        s,
        size,
        zone ? "zone" : "major",
      );
    });
  }
  for (const kind of kinds) {
    const lines = (c.terrain[kind] ?? []).map((line) => line.map(geo));
    for (const points of lines) {
      path(kind, points);
    }
    if (kind === "road") {
      for (const points of lines) {
        path("median", points);
      }
    }
  }
  for (const area of c.boundaries) {
    if (area.type === "restricted") {
      defs.add("vfr-blue");
    }
    if (area.type === "corridor") {
      defs.add("vfr-hatch");
    }
    path(area.type, area.via.map(geo));
  }
  for (const place of c.places) {
    text(geo(place.at), place.name, 12, place.water ? "hydro" : "town");
  }
  for (const e of c.elevations) {
    const p = geo(e.at);
    mark(e.obstacle ? "vfr-obstacle" : "vfr-spot", p);
    text(
      offset(p, [0, -14]),
      `${e.feet}′`,
      12,
      e.obstacle ? "height" : "ident",
    );
  }
  const positions = new Map(
    Object.entries({ ...c.fixes, ...c.stations }).map(([id, f]) => [
      id,
      geo(f.at),
    ]),
  );
  for (const [id, pos] of Object.entries(c.waypoints ?? {})) {
    if (positions.has(id)) {
      throw new Error(`Duplicate waypoint ${id}`);
    }
    positions.set(id, geo(pos));
  }
  const resolve = (id: string) => {
    const inset = c.fixes[id]?.inset;
    if (inset) {
      return geo(inset);
    }
    const p = positions.get(id);
    if (p) {
      return p;
    }
    if (!/^[NS]\d/.test(id)) {
      throw new Error(`Unknown VFR point ${id}`);
    }
    return geo(id);
  };
  for (const route of c.routes) {
    const points = route.via.map(resolve);
    path(route.advisory ? "advisory" : "route", points);
    const legs = points.slice(1).map((p, i) => legGeometry(points[i], p));
    const start = legs[0],
      end = legs[legs.length - 1];
    if (["inbound", "both"].includes(route.direction)) {
      mark("vfr-direction", start.at(12), start.angle + 180);
    }
    if (["outbound", "both"].includes(route.direction)) {
      mark("vfr-direction", end.at(end.length - 12), end.angle);
    }
    const leg = legs[route.segment ?? 0];
    if (!leg) {
      throw new Error("Missing route label segment");
    }
    if (route.name) {
      text(leg.at(leg.length / 2, -10), route.name, 15, "major", leg.upright);
    }
    route.courses?.forEach((course, i) => {
      text(
        leg.at(leg.length * (i ? 0.8 : 0.2), 11),
        `${String(course).padStart(3, "0")}°`,
        15,
        "course",
        leg.upright,
      );
    });
  }
  path("runway", c.runway.map(geo));
  for (const a of c.annotations) {
    text(geo(a.at), a.text, 13, a.zone ? "zone" : "major", a.angle);
  }
  for (const a of c.airspace) {
    panel(geo(a.at), a.limits, 14, true);
  }
  for (const n of c.notes) {
    panel(geo(n.at), n.lines, n.emphasis ? 23 : 14);
  }
  for (const [id, s] of Object.entries(c.stations)) {
    const p = resolve(id),
      q = offset(p, c.deconfliction[id] ?? [0, -52]);
    path("rule", [p, q]);
    if (s.type === "vor-dme") {
      mark("enr-rose", p, 0, 1.43);
    }
    mark(`enr-${s.type}`, p);
    panel(
      q,
      [s.type === "ndb" ? "NDB" : "VOR/DME", `${s.frequency} ${id}`],
      13,
    );
  }
  for (const [id, f] of Object.entries(c.fixes)) {
    const p = resolve(id),
      [lat, lon] = degrees(f.at);
    if (f.inset) {
      panel(
        p,
        [
          `${id}  ${f.radial}`,
          `${minutes(lat, true)}  ${minutes(lon, false)}`,
          f.landmark ?? "",
        ],
        12,
      );
      mark(`vfr-${f.reporting}`, offset(p, [68, -15]), 0, 0.78);
      continue;
    }
    mark(`vfr-${f.reporting}`, p);
    const q = offset(p, c.deconfliction[id] ?? [0, 30]);
    const lines = [
      f.ident ?? id,
      ...(f.radial ? [f.radial] : []),
      ...(f.coordinates ? [minutes(lat, true), minutes(lon, false)] : []),
      ...(f.landmark ? [f.landmark] : []),
    ];
    lines.forEach((s, i) => {
      text(
        offset(q, [0, (i - (lines.length - 1) / 2) * 13]),
        s,
        i === 0 ? 15 : 11.5,
        i === 0 ? "ident" : "major",
      );
    });
  }
  for (const id of Object.keys(c.deconfliction))
    if (!positions.has(id)) {
      throw new Error(`Unknown VFR label ${id}`);
    }
  target = page;
  path("rule", [
    [l, t],
    [l, b],
    [r, b],
    [r, t],
    [l, t],
  ]);
  // Minute ticks are projected with the same calibration as the map.
  const [lat, lon] = degrees(c.projection.origin);
  for (let i = -60; i <= 60; i++) {
    const [x] = project(lat, lon + i / 60),
      [, y] = project(lat + i / 60, lon);
    const tick = i % 5 ? 7 : 13;
    if (x > l && x < r) {
      for (const [edge, d] of [
        [t, 1],
        [b, -1],
      ]) {
        path("rule", [
          [x, edge],
          [x, edge + d * tick],
        ]);
      }
      if (i % 10 === 0 && height > 1100) {
        text([x, b - 22], minutes(lon + i / 60, false).slice(0, -2), 10);
      }
    }
    if (y > t && y < b) {
      for (const [edge, d] of [
        [l, 1],
        [r, -1],
      ]) {
        path("rule", [
          [edge, y],
          [edge + d * tick, y],
        ]);
      }
      if (i % 5 === 0 && y > t + 65 && y < b - 65) {
        text([l + 31, y], minutes(lat + i / 60, true).slice(0, -2), 10);
      }
    }
  }
  text([l + 100, t - 15], `GSPRM    ${c.date}`, 14);
  text([r - 180, t - 15], `${c.airport}     ${c.index}     ${c.location}`, 16);
  const h = c.communications.length * (height > 1100 ? 46 : 38);
  const w = height > 1100 ? 326 : 260;
  target.push(
    element("vfr-panel", { x: r - 328 - w, y: t, width: w, height: h }),
  );
  for (const [i, [name, freq]] of c.communications.entries()) {
    text(
      [r - 328 - w / 2, t + ((i + 0.5) * h) / c.communications.length],
      `${name}    ${freq}`,
      height > 1100 ? 14 : 12,
    );
  }
  target.push(
    element("vfr-panel", { x: r - 328, y: t, width: 328, height: h }),
  );
  c.information.forEach((s, i) => {
    text([r - 164, t + ((i + 0.5) * h) / c.information.length], s, 14);
  });
  text(
    [(l + r) / 2, b + 21],
    `${c.airport}   •   ${c.index}   •   ${c.scale}    HISTORICAL TRAINING CHART    •    NOT FOR NAVIGATION`,
    13,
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
    description: "Generalized historical reproduction. Not for navigation.",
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
