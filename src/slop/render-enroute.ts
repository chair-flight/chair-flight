import { Layout, legGeometry, offset, pair, round } from "./enroute-layout.ts";
import { degrees, enrouteSchema, projection } from "./enroute-model.ts";
import type { Enroute, Leg, Point } from "./enroute-model.ts";

type Item = {
  draw: string;
  geometry: Record<string, string>;
  text?: string;
  children?: Item[];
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
  [...s].reduce(
    (w, c) =>
      w +
      (c === " "
        ? 0.28
        : /[I1.()]/.test(c)
          ? 0.38
          : /[MW]/.test(c)
            ? 0.87
            : 0.63) *
        size,
    0,
  );
export function compileEnroute(
  input: unknown,
  metric: (key: string) => number,
) {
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
  const definitions = new Set(["enr-fringe", "enr-fir"]);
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
  function mark(name: string, p: Point, angle = 0, scale = 1) {
    definitions.add(name);
    marks.push(
      item("symbol", {
        href: `#${name}`,
        transform:
          transform(p, angle) + (scale !== 1 ? ` scale(${scale})` : ""),
      }),
    );
  }
  function label(
    dest: Item[],
    p: Point,
    text: string,
    size: number,
    kind: string,
    angle = 0,
  ) {
    dest.push(
      item(
        "enr-label",
        { transform: transform(p, angle), "font-size": size, class: kind },
        text,
      ),
    );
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
      if (kind === "reference") {
        layout.reserve(at, measured(e.text, size), size + 1, e.angle);
      }
      label(dest, at, e.text, size, kind, e.angle);
    }
  }
  if (terrain.water) {
    path(base, "enroute-water", `M${left} ${top}H${right}V${bottom}H${left}Z`);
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
  captions(terrain.soundings, "sea", 11, base);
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
      label(
        base,
        offset(p, [14, 9]),
        `${(lat < 0 ? "S" : "N") + Math.abs(lat)}°`,
        8,
        "grid",
      );
      label(
        base,
        offset(p, [-5, -14]),
        (lon < 0 ? "W" : "E") + digits(Math.abs(lon)),
        8,
        "grid",
        -90,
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
    contours("dashed-curve-37", [v.via]);
    captions(v.labels, "grid", 10);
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
  contours("curve-195", airspace.helicopter, true);
  captions(airspace.helicopterLabels, "helicopter", 7.4);
  const restricted =
    airspace.specialUse.map((q) => `${line(q.map(geo))}Z`).join("") +
    airspace.rings
      .map(({ at, radius: r }) => {
        const [x, y] = geo(at);
        return `M${pair([x - r, y])}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`;
      })
      .join("");
  path(zones, "enr-restricted-fringe", restricted);
  path(zones, "curve-199", restricted);
  contours("curve-199", airspace.dividers);
  const boundary = {
    sector: "curve-200",
    advisory: "dashed-curve-38",
    control: "curve-200",
    terminal: "enr-terminal",
  };
  for (const b of airspace.boundaries) {
    contours(boundary[b.type], [b.via]);
  }
  for (const fir of airspace.fir) {
    contours("enr-fir-fringe", [fir.via]);
    contours("curve-205", [fir.via]);
    captions(fir.labels, "fir", 8);
  }
  captions(airspace.identifiers, "restricted");
  contours("curve-201", airspace.pointers);
  captions(airspace.sectors, "airspace");
  captions(airspace.refuelling, "sector");
  for (const c of airspace.controlled) {
    const p = geo(c.at),
      text = `Class (${c.classification})`,
      size = c.name.length > 2 ? 6.1 : 6.9;
    const w = measured(text, size) + 10;
    zones.push(
      item("enr-class", { x: p[0] - w / 2, y: p[1] - 5, width: w, height: 10 }),
    );
    label(zones, p, text, size, "airspace");
    c.name.forEach((s, i) => {
      label(
        zones,
        offset(p, [0, -3 - (c.name.length - i) * (size + 1)]),
        s,
        size,
        "airspace",
      );
    });
    [c.limit, ...(c.above ?? [])].forEach((s, i) => {
      label(
        zones,
        offset(p, [0, 10 + i * 8]),
        s,
        size - 0.3,
        i ? "airport" : "airspace",
      );
    });
    layout.reserve(
      offset(p, [0, -5]),
      Math.max(w, ...c.name.map((s) => measured(s, size))),
      24 + c.name.length * size,
    );
  }
  for (const platform of chart.platforms) {
    const p = geo(platform.at);
    mark("enr-platform", p);
    const w = measured(platform.name, 6.6);
    label(
      zones,
      layout.place(
        [
          offset(p, [6 + w / 2, -4]),
          offset(p, [0, -9]),
          offset(p, [0, 9]),
          offset(p, [-6 - w / 2, -4]),
        ],
        w,
        7,
      ),
      platform.name,
      6.6,
      "radio",
    );
  }
  for (const ref of chart.terminalReferences) {
    const p = geo(ref.at);
    mark("enr-terminal-pointer", p, ref.angle);
    const r = (ref.angle * Math.PI) / 180;
    label(
      zones,
      offset(p, [13 * Math.sin(r), -13 * Math.cos(r)]),
      ref.name,
      7,
      "station",
      ref.angle,
    );
    label(
      zones,
      offset(p, [21 * Math.sin(r), -21 * Math.cos(r)]),
      ref.airport,
      7,
      "station",
      ref.angle,
    );
  }
  for (const a of chart.aerodromes) {
    mark(a.military ? "enr-military" : "enr-airport", geo(a.at));
  }
  captions(chart.references, "reference", 7.5, zones);
  for (const [kind, entries] of Object.entries(chart.routeLabels)) {
    for (const entry of entries) {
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
  const morse: { morse: string; at: Point; size: Point }[] = [];
  for (const [key, s] of Object.entries(chart.stations)) {
    const p = resolve(key);
    if (s.rose) {
      mark("enr-rose", p);
    }
    mark(`enr-${s.type}`, p);
    const radius = s.rose ? metric("rose-radius") : 6;
    layout.reserve(p, radius * 2, radius * 2);
    if (!s.name) {
      continue;
    }
    const text = `${s.frequency} ${key}`,
      w = Math.max(62, measured(text, 9) + 16, measured(s.name, 7) + 6);
    const box = adjust(`${key}.box`, p, [
      0,
      (s.box === "south" ? 1 : -1) * (radius + 26),
    ]);
    const { at, length } = legGeometry(p, box);
    if (length > radius + 16) {
      marks.push(
        item("area-3", {
          points: [
            pair(at(radius)),
            pair(at(length, 4)),
            pair(at(length, -4)),
          ].join(" "),
        }),
      );
    }
    const [x, y] = box;
    marks.push(
      item("enr-station-box", {
        x: x - w / 2,
        y: y - 14,
        width: w,
        height: 28,
      }),
    );
    layout.reserve(box, w, 28);
    label(marks, [x, y - 9], s.name, 7, "station");
    label(marks, [x + 4, y], text, 9, "station");
    if (s.type === "vor-dme") {
      label(marks, [x - w / 2 + 5, y - 2], "D", 6, "station");
    }
    if (s.serviceVolume) {
      label(
        marks,
        [x - w / 2 + 5, y + 4],
        `(${s.serviceVolume})`,
        5,
        "station",
      );
    }
    morse.push({ morse: key, at: [x - 17, y + 8], size: [34, 1.3] });
  }
  for (const [key, a] of Object.entries(chart.airports)) {
    const p = resolve(a.at);
    if (a.zone && a.airspaceClass) {
      label(
        zones,
        offset(p, [0, -a.zone]),
        `(${a.airspaceClass})`,
        7.5,
        "airport",
      );
    }
    if (a.zone) {
      zones.push(item("circle-93", { cx: p[0], cy: p[1], r: a.zone }));
    }
    for (const heading of a.localizers ?? []) {
      mark("enr-localizer", p, heading);
    }
    mark(`enr-${a.type ?? "airport"}`, p, 0, a.stations?.length ? 0.7 : 1);
    const lines = [...(a.radio ? [a.radio] : []), a.name, `${key} ${a.info}`];
    for (const id of a.stations ?? []) {
      const s = chart.stations[id];
      if (!s) {
        throw new Error(`Missing airport station ${id}`);
      }
      if (s.channel) {
        lines.push(
          `${s.type === "tacan" ? "TAC" : "DME"}-${s.channel} ${id}`,
          `(${s.frequency})`,
        );
      } else {
        lines.push(`${s.frequency} ${id}`);
      }
    }
    const center = adjust(`${key}.label`, p, [0, -30]);
    layout.reserve(
      center,
      Math.max(...lines.map((s) => measured(s, 7))),
      lines.length * 8,
    );
    lines.forEach((s, i) => {
      label(
        labels,
        offset(center, [0, (i - (lines.length - 1) / 2) * 8]),
        s,
        7,
        a.type === "vfr" ? "radio" : "airport",
      );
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
      const h = 12,
        w = measured(c.channels.join(" "), 9) + 10;
      layout.reserve(p, w, 25);
      marks.push(
        item("enr-weather", {
          x: p[0] - w / 2,
          y: p[1] - 2,
          width: w,
          height: h,
        }),
      );
      label(marks, offset(p, [0, -14]), c.service, 7, "weather");
      label(marks, offset(p, [0, -7]), "WX", 5.5, "weather");
      label(marks, offset(p, [0, 4]), c.channels.join(" "), 9, "weather");
    } else {
      panel(geo(c.at), [c.service, ...c.channels], true);
    }
  }
  for (const note of chart.notes) {
    panel(geo(note.at), note.lines, false);
  }
  for (const [key, f] of Object.entries(chart.fixes)) {
    const p = resolve(key);

    const compulsory = typeof f !== "string" && f.reporting === "compulsory";
    const rnav = typeof f !== "string" && f.type === "rnav";
    mark(
      (rnav ? "sym-wp" : "sym-fix") + (compulsory ? "-c" : ""),
      p,
      0,
      rnav ? 0.69 : 0.91,
    );
  }

  const edges = new Map<string, string>();
  const legs: {
    key: string;
    route: string;
    leg: Leg;
    geometry: ReturnType<typeof legGeometry>;
    start: number;
    end: number;
  }[] = [];
  const clearance = (k: string) =>
    chart.stations[k]?.rose
      ? metric("rose-radius")
      : chart.fixes[k]
        ? 4
        : chart.stations[k]
          ? 6
          : 0;
  function connect(u: string, v: string) {
    const key = [u, v].sort().join("/");
    const geometry = legGeometry(resolve(u), resolve(v));
    const { at, length, angle } = geometry;
    const start = clearance(u),
      end = length - clearance(v);
    // Closely spaced symbols can obscure an entire leg. Keep its topology
    // and labels without drawing a reversed line through both symbols.
    if (end <= start) {
      return { geometry, start: 0, end: length };
    }
    if (!edges.has(key)) {
      edges.set(key, line([at(start), at(end)]));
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
        leg,
        ...connect(u, v),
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
    legs.push({ key: `${a}-${b}`, route: "", leg, ...connect(a, b) });
  }
  for (const [a, b] of chart.connections) {
    connect(a, b);
  }
  path(tracks, "enroute-track", [...edges.values()].join(""));
  const gap = metric("label-gap"),
    shieldHeight = metric("shield-height");
  const deltas = [0, -0.06, 0.06, -0.12, 0.12, -0.18, 0.18, -0.24, 0.24];
  for (const {
    key,
    route,
    leg,
    geometry: { at, angle, length, upright },
    start,
    end,
  } of legs) {
    const dir = leg.designator;
    const setting = adjustments.get(key);
    if (setting && !("along" in setting)) {
      throw new Error(`Expected along for ${key}`);
    }
    if (setting) {
      adjustments.delete(key);
    }
    const half =
      measured(route, metric("designator-size")) / 2 +
      metric("designator-padding");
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
      );
      middle = Math.hypot(center[0] - at(0)[0], center[1] - at(0)[1]);
      const h = shieldHeight / 2;
      const head = metric("shield-head");
      const d =
        dir === "both"
          ? `M-${half} -${h}H${half}V${h}H-${half}Z`
          : `M-${half} -${h}H${half - 2}l-1 -${h / 2} ${head} ${1.5 * h} -${head} ${1.5 * h} 1 -${h / 2}H-${half}Z`;
      labels.push(
        item("enr-shield", {
          transform: transform(center, angle + (dir === "reverse" ? 180 : 0)),
          d,
        }),
      );
      labels.push(
        item(
          "enr-designator",
          {
            transform: transform(center, upright),
            "font-size": metric("designator-size"),
          },
          route,
        ),
      );
      if (leg.note) {
        const note = at(middle - (dir === "reverse" ? -1 : 1) * (half + 5));
        labels.push(
          item("enr-class", {
            x: note[0] - 4.6,
            y: note[1] - 4,
            width: 9.2,
            height: 8,
            transform: `rotate(${round(upright)} ${pair(note)})`,
          }),
        );
        label(labels, note, leg.note, 5.6, "reference", upright);
        layout.reserve(note, 10, 9, upright);
      }
    }
    function annotation(
      text: string,
      size: number,
      kind: string,
      side: number,
      along?: number,
    ) {
      const w = measured(text, size) + 1;
      const d = along ?? middle;
      const options = candidates(d, w / 2 + 1, side);
      if (side !== 0) {
        options.push(...candidates(d, w / 2, side + Math.sign(side) * size));
      } else {
        options.push(...candidates(d, w / 2, -8), ...candidates(d, w / 2, 8));
      }
      const override = `${key}.${kind}`;
      const target = layout.place(
        adjustments.has(override)
          ? [adjust(override, at(d, side), [0, 0])]
          : options,
        w,
        size,
        upright,
      );
      if (kind === "total") {
        labels.push(
          item("enr-station-box", {
            transform: transform(target, upright),
            x: -w / 2 - 3,
            y: -5,
            width: w + 6,
            height: 10,
          }),
        );
      }
      label(labels, target, text, size, kind, upright);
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
      );
    }
    if (leg.courseAtEnd !== undefined) {
      annotation(digits(leg.courseAtEnd), courseSize, "course", 0, end - 15);
    }
    if (leg.distance) {
      annotation(String(leg.distance), distanceSize, "distance", -clearance);
    }
    if (leg.mea) {
      annotation(leg.mea, metric("mea-size"), "mea", clearance);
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
      annotation(String(leg.total), 8, "total", -clearance - 12);
    }
  }
  for (const [key, f] of Object.entries(chart.fixes)) {
    const p = resolve(key),
      size = metric("fix-size");
    const extra = typeof f !== "string" && f.onRequest;
    const w = Math.max(measured(key, size), extra ? 50 : 0),
      h = extra ? 16 : 9;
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
    const center = layout.place(
      adjustments.has(labelKey)
        ? [adjust(labelKey, p, [0, 0])]
        : options.map((d) => offset(p, d)),
      w,
      h,
      0,
      true,
    );
    label(labels, offset(center, [0, extra ? -3 : 0]), key, size, "fix");
    if (extra) {
      label(
        labels,
        offset(center, [0, 5]),
        `(On request ${extra})`,
        5.5,
        "request",
      );
    }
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
  chart.margins.columns.forEach((s, i) => {
    label(
      margin,
      [((i + 0.5) * width) / chart.margins.columns.length, bottom + 16],
      s,
      16,
      "grid",
    );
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
          edge === "east"
            ? [right + 10 + i * 10, y]
            : [x + 18, bottom + 11 + i * 10],
          s,
          8,
          "grid",
          edge === "east" ? -90 : 0,
        );
      });
    }
  }
  label(
    margin,
    [width / 2, height - 14],
    `${chart.title}   •   NOT FOR NAVIGATION`,
    9,
    "footer",
  );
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
            children: [...content, ...morse],
          },
          ...margin,
        ],
      },
    ],
  };
}
