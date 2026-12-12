import { readFile, writeFile } from "node:fs/promises";
import { create } from "xmlbuilder2";
import { parse } from "yaml";
import { z } from "zod/mini";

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
  fix?: string;
  geometry?: Record<string, string>;
  text?: string;
  tail?: string;
  children?: Entry[];
};
type Track = {
  via: string[];
  airway?: string;
  gaps?: number[];
  bar?: "start" | "end" | "both";
  weight?: "fine" | "medium" | "heavy";
};
type Morse = { morse: string; at: [number, number]; size: [number, number] };
type Entry = Drawing | Track | Morse | { style: string[] } | { reuse: string };

const attributes = z.record(z.string(), z.string());
const entry: z.ZodMiniType<Entry> = z.union([
  z.strictObject({
    via: z.array(z.string()).check(z.minLength(2)),
    airway: z.optional(z.string()),
    gaps: z.optional(z.array(z.number().check(z.nonnegative()))),
    bar: z.optional(z.enum(["start", "end", "both"])),
    weight: z.optional(z.enum(["fine", "medium", "heavy"])),
  }),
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
    fix: z.optional(z.string()),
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
  fixes: z.optional(z.record(z.string(), z.tuple([z.number(), z.number()]))),
  title: z.optional(z.string()),
  titleId: z.optional(z.string()),
  description: z.optional(z.string()),
  drawing: z.array(entry),
});

const allowedAttribute =
  /^(?:data-[\w-]+|aria-[\w-]+|class|role|id|preserveAspectRatio|clip-path|mask|marker-end|style|d|[cd]?[xy][12]?|r[xy]?|[cd]y|[cd]x|width|height|viewBox|fill|stroke|font-size|letter-spacing|offset|textLength|lengthAdjust|startOffset|markerHeight|markerWidth|markerUnits|orient|refX|refY|patternUnits|patternTransform|maskUnits|dx|dy|stop-color|stop-opacity|text-anchor|points|transform|href)$/;

const setGeometry = (node: Builder, geometry: Record<string, string>) => {
  for (const [key, value] of Object.entries(geometry)) {
    const localLink = /^#[\w.-]+$/.test(value);
    const valid = allowedAttribute.test(key) && (key !== "href" || localLink);
    if (!valid) throw new Error(`Invalid drawing attribute: ${key}`);
    node.att(key, value);
  }
};

const renderChartDrawing = (input: unknown, glossary: Builder) => {
  const chart = drawingSchema.parse(input);
  const elements = new Map<string, { element: Element; builder: Builder }>();
  glossary.each(
    (child) => {
      if (child.node.nodeType !== 1) return;
      const element = child.node as unknown as Element;
      const id = element.getAttribute("id");
      if (id) elements.set(id, { element, builder: child });
    },
    false,
    true,
  );

  const root = create().ele("http://www.w3.org/2000/svg", "svg");
  setGeometry(root, chart.page);
  if (chart.title) {
    const title = root.ele("title").txt(chart.title);
    if (chart.titleId) title.att("id", chart.titleId);
  }
  if (chart.description) root.ele("desc").txt(chart.description);

  const resolveFix = (ident: string) => {
    const fix = chart.fixes?.[ident];
    if (!Array.isArray(fix)) throw new Error(`Unknown fix: ${ident}`);
    return fix;
  };

  const append = (parent: Builder, entries: Entry[]) => {
    for (const item of entries) {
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
      if ("via" in item) {
        const points = item.via.map(resolveFix);
        const { bar, weight } = item;
        const gaps = item.gaps ?? (bar && points.map(() => 0));
        if (gaps && gaps.length !== points.length) {
          throw new Error("Provide one gap per fix");
        }
        const path = gaps
          ? points
              .slice(1)
              .map(([x, y], i) => {
                const [a, b] = points[i];
                const distance = Math.hypot(x - a, y - b);
                if (distance <= gaps[i] + gaps[i + 1]) {
                  throw new Error(
                    `Overlapping gaps on ${item.via[i]} to ${item.via[i + 1]}`,
                  );
                }
                const dx = (x - a) / distance;
                const dy = (y - b) / distance;
                const start = [a + dx * gaps[i], b + dy * gaps[i]];
                const end = [x - dx * gaps[i + 1], y - dy * gaps[i + 1]];
                const format = (pair: number[]) =>
                  pair.map((value) => +value.toFixed(2)).join(",");
                const cap = (point: number[]) => {
                  const angle = (Math.atan2(dy, dx) * 180) / Math.PI;
                  append(parent, [
                    {
                      draw: "enroute-termination",
                      geometry: {
                        transform: `translate(${format(point)}) rotate(${+angle.toFixed(2)})`,
                      },
                    },
                  ]);
                };
                if (i === 0 && (bar === "start" || bar === "both")) cap(start);
                if (
                  i === points.length - 2 &&
                  (bar === "end" || bar === "both")
                ) {
                  cap(end);
                }
                return `M${format(start)}L${format(end)}`;
              })
              .join("")
          : `M${points.join(" L")}`;
        append(parent, [
          {
            draw: weight ? `enroute-track-${weight}` : "enroute-track",
            geometry: {
              d: path,
              ...(item.airway && { "data-airway": item.airway }),
              "data-via": item.via.join(" "),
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
        const definition = elements.get(`drawing-definition-${item.reuse}`);
        if (!definition) {
          throw new Error(`Unknown glossary definition: ${item.reuse}`);
        }
        parent.import(definition.builder.first());
        continue;
      }

      const template = elements.get(`drawing-${item.draw}`)?.element;
      if (!template) throw new Error(`Unknown drawing: ${item.draw}`);
      const node = parent.ele(template.localName);
      for (const attr of Array.from(template.attributes)) {
        if (attr.name !== "id") node.att(attr.name, attr.value);
      }
      if (item.geometry) setGeometry(node, item.geometry);
      if (item.fix) {
        const position = `translate(${resolveFix(item.fix)})`;
        const transform = item.geometry?.transform ?? "";
        node.att("transform", `${position} ${transform}`.trim());
        node.att("data-ident", item.fix);
      }
      if (item.text) node.txt(item.text);
      if (item.children) append(node, item.children);
      if (item.tail) parent.txt(item.tail);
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

const number = z.number();
const positive = z.number().check(z.positive());
const point = z.tuple([number, number]);
const dimensions = z.tuple([positive, positive]);
const placement = { at: point, angle: z.optional(number) };
const chartSchema = z.strictObject({
  title: z.string(),
  size: dimensions,
  icao: z.string(),
  iata: z.string(),
  procedure: z.string(),
  index: z.string(),
  description: z.optional(z.string()),
  clips: z.optional(z.record(z.string(), z.array(point).check(z.minLength(3)))),
  layers: z.record(z.string(), z.array(z.looseObject({ draw: z.string() }))),
});

const position = (at: number[], angle = 0) =>
  `translate(${at.join(" ")}) rotate(${angle})`;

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
  const glossaryRoot = create(glossary).root();
  if (inputData && typeof inputData === "object" && "drawing" in inputData) {
    await writeFile(output, renderChartDrawing(inputData, glossaryRoot));
    return;
  }
  const chart = chartSchema.parse(inputData);
  const catalog = new Map<string, typeof glossaryRoot>();
  glossaryRoot.each(
    (node) => {
      const id =
        node.node.nodeType === 1 && asElement(node.node).getAttribute("id");
      if (id) catalog.set(id, node);
    },
    false,
    true,
  );

  const [width, height] = chart.size;
  const svg = create().ele("svg", {
    xmlns: "http://www.w3.org/2000/svg",
    width,
    height,
    viewBox: `0 0 ${width} ${height}`,
    class: "jeppesen-chart",
    "data-icao": chart.icao,
    "data-iata": chart.iata,
    "data-index": chart.index,
    "data-procedure": chart.procedure,
  });
  svg.ele("title").txt(chart.title);
  if (chart.description) svg.ele("desc").txt(chart.description);
  const defs = svg.ele("defs");
  const imported = new Set<string>();
  const importSymbol = (id: string) => {
    if (imported.has(id)) return;
    const source = catalog.get(id);
    if (!source) throw new Error(`Missing glossary definition: ${id}`);
    imported.add(id);
    source.each(
      (child) => {
        const href =
          child.node.nodeType === 1
            ? asElement(child.node).getAttribute("href")
            : null;
        if (href?.startsWith("#")) importSymbol(href.slice(1));
      },
      false,
      true,
    );
    defs.import(source);
  };

  for (const [layer, entries] of Object.entries(chart.layers)) {
    const group = svg.ele("g", { "data-layer": layer });
    const clip = chart.clips?.[layer];
    if (clip) {
      const id = `clip-${Object.keys(chart.layers).indexOf(layer)}`;
      defs.ele("clipPath", { id }).ele("polygon", {
        points: clip.map((p) => p.join(",")).join(" "),
      });
      group.att("clip-path", `url(#${id})`);
    }
    for (const [index, { draw, ...args }] of entries.entries()) {
      try {
        const id = `plate-${draw}`;
        const source = catalog.get(id);
        const sample = source && asElement(source.node);
        const kind = sample?.getAttribute("data-chart");
        if (!sample || !kind) {
          throw new Error(`Unknown glossary entry: ${draw}`);
        }
        if (kind === "mark") {
          const { at, angle, scale } = z
            .strictObject({ ...placement, scale: z.optional(positive) })
            .parse(args);
          importSymbol(id);
          group.ele("use", {
            href: `#${id}`,
            transform: position(at, angle) + (scale ? ` scale(${scale})` : ""),
          });
          continue;
        }

        if (kind === "captioned" && source) {
          const { at, angle, fields } = z
            .strictObject({
              ...placement,
              fields: z.record(z.string(), z.string()),
            })
            .parse(args);
          const symbol = group.import(source).last();
          symbol.removeAtt("id").att({
            transform: position(at, angle),
            "data-glossary": draw,
          });
          const captions = Array.from(
            asElement(symbol.node).getElementsByTagName("text"),
          );
          const used = new Set<string>();
          for (const caption of captions) {
            if (!caption) continue;
            const key = caption.getAttribute("data-field");
            if (!key) continue;
            if (!Object.hasOwn(fields, key)) {
              throw new Error(`Missing field: ${key}`);
            }
            caption.textContent = fields[key];
            used.add(key);
          }
          if (used.size !== Object.keys(fields).length) {
            throw new Error("Unexpected caption field");
          }
          continue;
        }

        const instance = (attributes: Record<string, string | number>) => {
          const el = group.ele(sample.nodeName);
          for (const attr of Array.from(sample.attributes)) {
            if (attr.name !== "id" && !attr.name.startsWith("data-")) {
              const reference = /^url\(#([\w-]+)\)$/.exec(attr.value);
              if (reference) importSymbol(reference[1]);
              el.att(attr.name, attr.value);
            }
          }
          return el.att({ "data-glossary": draw, ...attributes });
        };
        switch (kind) {
          case "morse": {
            const {
              at: [x, y],
              size: [width, height],
              ident,
            } = z
              .strictObject({
                at: point,
                size: dimensions,
                ident: z.string().check(z.regex(/^[A-Z]+$/)),
              })
              .parse(args);
            const { pulses, unit } = chartMorse(ident, width);
            pulses.reduce((end, pulse) => {
              const start = end + pulse.gap * unit;
              instance({ x: start, y, width: pulse.width * unit, height });
              return start + pulse.width * unit;
            }, x - unit);
            break;
          }
          case "curve": {
            const { path, at, angle } = z
              .strictObject({
                path: z
                  .string()
                  .check(z.regex(/^[Mm][MmZzLlHhVvCcSsQqTtAa0-9.,+eE\s-]+$/)),
                at: z.optional(point),
                angle: z.optional(number),
              })
              .parse(args);
            instance({
              d: path,
              ...(at && { transform: position(at, angle) }),
            });
            break;
          }
          case "area":
          case "line": {
            const minimum = kind === "area" ? 3 : 2;
            const { points } = z
              .strictObject({
                points: z.array(point).check(z.minLength(minimum)),
              })
              .parse(args);
            instance({ points: points.map((p) => p.join(",")).join(" ") });
            break;
          }
          case "box": {
            const {
              at: [x, y],
              size: [w, h],
              angle,
              rounding,
            } = z
              .strictObject({
                at: point,
                size: dimensions,
                angle: z.optional(number),
                rounding: z.optional(positive),
              })
              .parse(args);
            instance({
              x,
              y,
              width: w,
              height: h,
              ...(angle !== undefined && {
                transform: `rotate(${angle} ${x} ${y})`,
              }),
              ...(rounding && { rx: rounding }),
            });
            break;
          }
          case "circle": {
            const {
              at: [cx, cy],
              radius,
            } = z.strictObject({ at: point, radius: positive }).parse(args);
            instance({ cx, cy, r: radius });
            break;
          }
          case "label": {
            const label = z
              .strictObject({
                ...placement,
                text: z.string(),
                size: positive,
                stretch: z.optional(positive),
                anchor: z.optional(z.enum(["start", "middle", "end"])),
                fit: z.optional(positive),
                tracking: z.optional(number),
              })
              .parse(args);
            const el = instance({
              transform: `${position(label.at, label.angle)} scale(${label.stretch ?? 1} 1)`,
              "text-anchor": label.anchor ?? "start",
              "font-size": label.size,
            });
            if (label.tracking) {
              el.att("letter-spacing", String(label.tracking));
            }
            if (label.fit) {
              el.att({
                textLength: label.fit,
                lengthAdjust: "spacingAndGlyphs",
              });
            }
            el.txt(label.text);
            break;
          }
          case "ticks": {
            const ticks = z
              .strictObject({
                ...placement,
                spacing: positive,
                count: z.int().check(z.positive()),
                phase: z.int().check(z.nonnegative()),
                direction: z.union([z.literal(-1), z.literal(1)]),
              })
              .parse(args);
            const cycle = sample
              .getAttribute("data-lengths")
              ?.split(" ")
              .map(Number);
            if (
              !cycle?.length ||
              cycle.some((n) => !Number.isFinite(n) || n <= 0)
            ) {
              throw new Error(`Invalid tick pattern: ${draw}`);
            }
            const marks = Array.from({ length: ticks.count }, (_, i) => {
              const x = Number((i * ticks.spacing).toFixed(4));
              const length = cycle[(i + ticks.phase) % cycle.length];
              return `M${x} 0v${ticks.direction * length}`;
            });
            instance({
              transform: position(ticks.at, ticks.angle),
              d: marks.join(" "),
            });
            break;
          }
          default:
            throw new Error(`Unknown drawing kind: ${kind}`);
        }
      } catch (cause) {
        throw new Error(`${input}, ${layer}[${index}] (${draw})`, { cause });
      }
    }
  }
  await writeFile(
    output,
    `${svg.end({ headless: true, prettyPrint: true })}\n`,
  );
};

const [input, output, ...extra] = process.argv.slice(2);
if (
  extra.length ||
  !input ||
  !output ||
  !/\.svg$/i.test(output) ||
  !/\.ya?ml$/i.test(input)
) {
  throw new Error(
    "Usage: node src/slop/render-chart-blueprint.ts chart.yaml output.svg",
  );
}
await renderChart(input, output);
