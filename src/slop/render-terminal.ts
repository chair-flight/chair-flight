import { z } from "zod/mini";
import { legGeometry, offset, pair } from "./enroute-layout.ts";
import {
  degrees,
  type Point,
  projection,
  projectionSchema,
} from "./enroute-model.ts";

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
    type: z.enum(["star", "sid", "airport", "approach", "radar", "procedures"]),
    id: name,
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

export function compileTerminal(input: unknown) {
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
