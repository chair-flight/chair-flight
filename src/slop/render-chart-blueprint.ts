import { readFile, writeFile } from "node:fs/promises";
import { create } from "xmlbuilder2";
import { parse } from "yaml";
import { z } from "zod/mini";
import { compileEnroute } from "./render-enroute.ts";
import { compileSectional } from "./render-sectional.ts";
import { compileTerminal } from "./render-terminal.ts";
import { compileVfr } from "./render-vfr.ts";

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
const positive = z.number().check(z.positive());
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
  /^(?:data-[\w-]+|aria-[\w-]+|class|role|id|preserveAspectRatio|clip-path|mask|marker-end|style|d|[cd]?[xy][12]?|r[xy]?|[cd]y|[cd]x|width|height|viewBox|fill|stroke|font-size|letter-spacing|offset|textLength|lengthAdjust|startOffset|markerHeight|markerWidth|markerUnits|orient|refX|refY|patternUnits|patternTransform|maskUnits|dx|dy|stop-color|stop-opacity|text-anchor|points|transform|href)$/;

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

export const renderChart = async (input: string, output: string) => {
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
  if (inputData.type === "sectional") {
    compiled = compileSectional(inputData);
  } else if (inputData.type === "vfr") {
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
if (import.meta.main) {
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
}
