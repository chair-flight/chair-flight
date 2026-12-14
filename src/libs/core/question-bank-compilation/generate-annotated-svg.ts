import type { QuestionBankRawQuestionAnnex } from "../../schemas/question-bank-raw/question-bank-raw-question-annex.ts";
import type { QuestionBankRawQuestionAnnexAnnotation } from "../../schemas/question-bank-raw/question-bank-raw-question-annex-annotation.ts";
import type { QuestionBankRawQuestionAnnexAnnotationSvg } from "../../schemas/question-bank-raw/question-bank-raw-question-annex-annotation-svg.ts";

type SvgElement = {
  tagName: string;
  attributes: Map<string, string>;
  children: (SvgElement | string)[];
  removed?: boolean;
};

type Viewport = [x: number, y: number, width: number, height: number];
type Box = [left: number, top: number, right: number, bottom: number];
type Matrix = [number, number, number, number, number, number];

const unpaintedTags = new Set([
  "clipPath",
  "defs",
  "desc",
  "filter",
  "linearGradient",
  "marker",
  "mask",
  "metadata",
  "pattern",
  "radialGradient",
  "style",
  "symbol",
  "title",
]);

const identity: Matrix = [1, 0, 0, 1, 0, 0];

const pathSegmentSizes: Record<string, number> = {
  m: 2,
  l: 2,
  h: 1,
  v: 1,
  c: 6,
  q: 4,
};

const lengthAttributes = [
  "x",
  "y",
  "width",
  "height",
  "cx",
  "cy",
  "r",
  "rx",
  "ry",
  "x1",
  "y1",
  "x2",
  "y2",
];

const escapeText = (text: string) => {
  return text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
};

const decodeXml = (text: string): string => {
  if (!text.includes("&")) return text;
  const entities: Record<string, string> = {
    amp: "&",
    lt: "<",
    gt: ">",
    quot: '"',
    apos: "'",
  };
  return text.replace(
    /&(#x[\da-fA-F]+|#\d+|amp|lt|gt|quot|apos);|&/g,
    (_, key) => {
      if (!key) throw new Error("Invalid SVG entity.");
      if (key.startsWith("#x")) {
        return String.fromCodePoint(Number.parseInt(key.slice(2), 16));
      }
      if (key.startsWith("#")) {
        return String.fromCodePoint(Number(key.slice(1)));
      }
      return entities[key];
    },
  );
};

const getChildren = (node: SvgElement): SvgElement[] => {
  return node.children.filter(
    (child): child is SvgElement => typeof child !== "string" && !child.removed,
  );
};

const parseSvg = (svg: string) => {
  const token =
    /<!--.*?-->|<\?.*?\?>|<!\[CDATA\[.*?\]\]>|[^<]+|<\/([\w:.-]+)\s*>|<([\w:.-]+)/sy;
  const attribute = /\s+([\w:.-]+)\s*=\s*(?:"([^"<]*)"|'([^'<]*)')/y;
  const end = /\s*(\/?)>/y;
  const stack: SvgElement[] = [];
  const document: SvgElement = {
    tagName: "",
    attributes: new Map(),
    children: [],
  };
  while (token.lastIndex < svg.length) {
    const offset = token.lastIndex;
    const match = token.exec(svg);
    if (!match) throw new Error(`Unsupported SVG markup at ${offset}.`);
    const [raw, closing, tagName] = match;
    const parent = stack.at(-1) ?? document;
    if (closing) {
      if (stack.pop()?.tagName !== closing) {
        throw new Error(`Unexpected </${closing}>.`);
      }
      continue;
    }
    if (!tagName) {
      if (parent === document && !raw.startsWith("<") && raw.trim()) {
        throw new Error("Text outside SVG.");
      }
      const text = raw.startsWith("<") ? raw : escapeText(decodeXml(raw));
      parent.children.push(text);
      continue;
    }
    const attributes = new Map<string, string>();
    while (true) {
      attribute.lastIndex = token.lastIndex;
      const attr = attribute.exec(svg);
      if (!attr) break;
      const [, name, double, single] = attr;
      if (attributes.has(name)) {
        throw new Error(`Duplicate SVG attribute "${name}".`);
      }
      attributes.set(
        name,
        decodeXml((double ?? single).replace(/[\r\n\t]/g, " ")),
      );
      token.lastIndex = attribute.lastIndex;
    }
    end.lastIndex = token.lastIndex;
    const finish = end.exec(svg);
    if (!finish) throw new Error(`Invalid <${tagName}> at ${offset}.`);
    token.lastIndex = end.lastIndex;
    const element = { tagName, attributes, children: [] };
    parent.children.push(element);
    if (!finish[1]) stack.push(element);
  }
  const roots = getChildren(document);
  if (stack.length || roots.length !== 1 || roots[0].tagName !== "svg") {
    throw new Error("Invalid SVG document.");
  }
  return { document, root: roots[0] };
};

const getElements = (node: SvgElement): SvgElement[] => {
  const nodes: SvgElement[] = [];
  const visit = (element: SvgElement) => {
    nodes.push(element);
    for (const child of getChildren(element)) visit(child);
  };
  visit(node);
  return nodes;
};

const getText = (node: SvgElement): string => {
  return node.children
    .map((child) => {
      if (typeof child !== "string") return getText(child);
      if (child.startsWith("<![CDATA[")) return child.slice(9, -3);
      return child.startsWith("<") ? "" : decodeXml(child);
    })
    .join("");
};

const serializeSvg = (node: SvgElement | string): string => {
  if (typeof node === "string") return node;
  if (node.removed) return "";
  const content = node.children.map(serializeSvg).join("");
  if (!node.tagName) return content.trimEnd();
  const attributes = Array.from(node.attributes, ([name, value]) => {
    const escaped = value
      .replaceAll("&", "&amp;")
      .replaceAll('"', "&quot;")
      .replaceAll("<", "&lt;")
      .replace(/[\t\n\r]/g, (c) => `&#${c.charCodeAt(0)};`);
    return ` ${name}="${escaped}"`;
  }).join("");
  const opening = `<${node.tagName}${attributes}`;
  return content ? `${opening}>${content}</${node.tagName}>` : `${opening}/>`;
};

const parseNumbers = (text?: string) => {
  return (
    text?.match(/[-+]?(?:\d*\.\d+|\d+\.?)(?:e[-+]?\d+)?/gi)?.map(Number) ?? []
  );
};

const multiplyMatrices = (outer: Matrix, inner: Matrix): Matrix => {
  if (outer === identity) return inner;
  if (inner === identity) return outer;
  const [a, b, c, d, e, f] = outer;
  const [g, h, i, j, k, l] = inner;
  return [
    a * g + c * h,
    b * g + d * h,
    a * i + c * j,
    b * i + d * j,
    a * k + c * l + e,
    b * k + d * l + f,
  ];
};

const transformMatrix = (name: string, values: number[]): Matrix => {
  const [x = 0, y = 0, z = 0] = values;
  if (name === "translate") return [1, 0, 0, 1, x, y];
  if (name === "scale") return [x, 0, 0, values[1] ?? x, 0, 0];
  if (name === "matrix" && values.length === 6) return values as Matrix;
  const angle = (x * Math.PI) / 180;
  if (name === "skewX") return [1, 0, Math.tan(angle), 1, 0, 0];
  if (name === "skewY") return [1, Math.tan(angle), 0, 1, 0, 0];
  if (name !== "rotate") return identity;
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  return [cos, sin, -sin, cos, y - y * cos + z * sin, z - y * sin - z * cos];
};

const emptyBox = (): Box => {
  return [Infinity, Infinity, -Infinity, -Infinity];
};

const includePoint = (box: Box, x: number, y: number) => {
  box[0] = Math.min(box[0], x);
  box[1] = Math.min(box[1], y);
  box[2] = Math.max(box[2], x);
  box[3] = Math.max(box[3], y);
};

const transformBox = (box: Box, matrix: Matrix): Box => {
  if (matrix === identity) return box;
  const [a, b, c, d, e, f] = matrix;
  const [x, y, right, bottom] = box;
  return [
    Math.min(a * x, a * right) + Math.min(c * y, c * bottom) + e,
    Math.min(b * x, b * right) + Math.min(d * y, d * bottom) + f,
    Math.max(a * x, a * right) + Math.max(c * y, c * bottom) + e,
    Math.max(b * x, b * right) + Math.max(d * y, d * bottom) + f,
  ];
};

const pathBounds = (data: string): Box | null => {
  if (/[ast]/i.test(data)) return null;
  const box = emptyBox();
  const pen = { x: 0, y: 0, startX: 0, startY: 0 };
  for (const [, command, args] of data.matchAll(/([mlhvcqz])([^mlhvcqz]*)/gi)) {
    const type = command.toLowerCase();
    if (type === "z") {
      pen.x = pen.startX;
      pen.y = pen.startY;
      continue;
    }
    const size = pathSegmentSizes[type];
    const values = parseNumbers(args);
    if (!values.length || values.length % size) return null;
    const relative = command === type;
    for (const [i, value] of values.entries()) {
      if (i % size) continue;
      const x = relative ? pen.x : 0;
      const y = relative ? pen.y : 0;
      if (type !== "m") includePoint(box, pen.x, pen.y);
      if (type === "h") {
        pen.x = x + value;
      } else if (type === "v") {
        pen.y = y + value;
      } else {
        if (size >= 4) includePoint(box, x + value, y + values[i + 1]);
        if (size === 6) includePoint(box, x + values[i + 2], y + values[i + 3]);
        pen.x = x + values[i + size - 2];
        pen.y = y + values[i + size - 1];
        if (type === "m" && i === 0) {
          pen.startX = pen.x;
          pen.startY = pen.y;
        }
      }
      includePoint(box, pen.x, pen.y);
    }
  }
  return box;
};

const textBounds = (node: SvgElement, fontSize: number): Box | null => {
  const nodes = getElements(node);
  if (nodes.some((child) => child.tagName === "textPath")) return null;
  const read = (name: string) =>
    nodes.flatMap((child) => parseNumbers(child.attributes.get(name)));
  const xs = read("x");
  const ys = read("y");
  const shifts = [...read("dx"), ...read("dy")];
  const shift = shifts.reduce((total, value) => total + Math.abs(value), 0);
  const reach = (getText(node).length + 1) * fontSize + shift;
  return [
    (xs.length ? Math.min(...xs) : 0) - reach,
    (ys.length ? Math.min(...ys) : 0) - reach,
    (xs.length ? Math.max(...xs) : 0) + reach,
    (ys.length ? Math.max(...ys) : 0) + reach,
  ];
};

const shapeBounds = (node: SvgElement, fontSize: number): Box | null => {
  const { tagName, attributes } = node;
  const get = (name: string) => Number(attributes.get(name) ?? 0);
  const hasUnits = lengthAttributes.some((name) =>
    /[a-z%]\s*$/i.test(attributes.get(name) ?? ""),
  );
  if (hasUnits) return null;
  switch (tagName) {
    case "path":
      return pathBounds(attributes.get("d") ?? "");
    case "text":
      return textBounds(node, fontSize);
    case "image":
    case "rect": {
      if (!attributes.has("width") || !attributes.has("height")) return null;
      const x = get("x");
      const y = get("y");
      return [x, y, x + get("width"), y + get("height")];
    }
    case "ellipse":
    case "circle": {
      const cx = get("cx");
      const cy = get("cy");
      const rx = get(tagName === "circle" ? "r" : "rx");
      const ry = get(tagName === "circle" ? "r" : "ry");
      return [cx - rx, cy - ry, cx + rx, cy + ry];
    }
    case "line": {
      const box = emptyBox();
      includePoint(box, get("x1"), get("y1"));
      includePoint(box, get("x2"), get("y2"));
      return box;
    }
    case "polygon":
    case "polyline": {
      const box = emptyBox();
      const points = parseNumbers(attributes.get("points"));
      for (const [i, y] of points.entries()) {
        if (i % 2) includePoint(box, points[i - 1], y);
      }
      return box;
    }
    default:
      return null;
  }
};

const getReferencedIds = (nodes: SvgElement[]) => {
  const ids = new Set<string>();
  const collect = (value: string) => {
    if (!value.includes("#")) return;
    const pattern = /(?:^#|url\(\s*["']?#)([^"')\s]+)/g;
    for (const [, id] of value.matchAll(pattern)) ids.add(id);
  };
  for (const node of nodes) {
    for (const value of node.attributes.values()) collect(value);
    if (node.tagName === "style") collect(getText(node));
  }
  return ids;
};

const removeUnusedDefinitions = (root: SvgElement, nodes: SvgElement[]) => {
  const definitions = nodes
    .filter((node) => node.tagName === "defs")
    .flatMap(getChildren);
  if (!definitions.length) return;
  while (true) {
    const used = getReferencedIds(getElements(root));
    const unused = definitions.filter(
      (definition) =>
        !definition.removed &&
        getElements(definition).every(
          (node) =>
            node.tagName !== "style" &&
            !used.has(node.attributes.get("id") ?? ""),
        ),
    );
    if (!unused.length) return;
    for (const node of unused) node.removed = true;
  }
};

const isGroup = (node: SvgElement) => {
  return node.tagName === "g" || node.tagName === "a";
};

const hasEffect = (node: SvgElement, name: string) => {
  return (
    node.attributes.has(name) || node.attributes.get("style")?.includes(name)
  );
};

const createSvgMeasurements = (svg: string, nodes: SvgElement[]) => {
  const ids = new Map<string, SvgElement>();
  for (const node of nodes) {
    const id = node.attributes.get("id");
    if (id) ids.set(id, node);
  }

  const largest = (pattern: RegExp, minimum: number) => {
    return Array.from(svg.matchAll(pattern)).reduce(
      (max, match) => Math.max(max, Number(match[1])),
      minimum,
    );
  };

  const stroke = largest(/stroke-width\s*[:=]\s*"?\s*([\d.]+)/g, 1);
  const marker = largest(/marker(?:Width|Height)="([\d.]+)"/g, 3);
  const pad = 4 * stroke * marker;
  const fontSize = largest(
    /(?:font(?:-size)?|letter-spacing)\s*[:=]\s*"?[^;}"]*?([\d.]+)/g,
    16,
  );

  const transforms = new Map<string, Matrix>();
  const getTransform = (node: SvgElement): Matrix => {
    const text = node.attributes.get("transform");
    if (!text) return identity;
    const cached = transforms.get(text);
    if (cached) return cached;
    const operations = text.matchAll(/(\w+)\s*\(([^)]*)\)/g);
    const matrix = Array.from(operations).reduce(
      (result, [, name, args]) =>
        multiplyMatrices(result, transformMatrix(name, parseNumbers(args))),
      identity,
    );
    transforms.set(text, matrix);
    return matrix;
  };

  const bounds = new Map<SvgElement, Box | null>();
  const measure = (node: SvgElement): Box | null => {
    if (hasEffect(node, "filter") || hasEffect(node, "vector-effect")) {
      return null;
    }
    const matrix = getTransform(node);
    if (isGroup(node)) {
      const box = emptyBox();
      for (const child of getChildren(node)) {
        if (unpaintedTags.has(child.tagName)) continue;
        const childBox = getBounds(child);
        if (!childBox) return null;
        const [x1, y1, x2, y2] = transformBox(childBox, matrix);
        includePoint(box, x1, y1);
        includePoint(box, x2, y2);
      }
      return box[0] === Infinity ? null : box;
    }

    if (node.tagName === "use") {
      const attrs = node.attributes;
      const href = attrs.get("href") ?? attrs.get("xlink:href");
      const target = href && ids.get(href.slice(1));
      const box = target && getBounds(target);
      if (!box) return null;
      const dx = Number(attrs.get("x") ?? 0);
      const dy = Number(attrs.get("y") ?? 0);
      return transformBox(box, multiplyMatrices(matrix, [1, 0, 0, 1, dx, dy]));
    }

    const box = shapeBounds(node, fontSize);
    if (!box) return null;
    const [x1, y1, x2, y2] = box;
    return transformBox([x1 - pad, y1 - pad, x2 + pad, y2 + pad], matrix);
  };

  const getBounds = (node: SvgElement): Box | null => {
    const cached = bounds.get(node);
    if (cached !== undefined) return cached;
    bounds.set(node, null);
    const box = measure(node);
    bounds.set(node, box);
    return box;
  };

  return { getBounds, getTransform, clearBounds: () => bounds.clear() };
};

const removeSvgElementsOutsideViewport = (
  root: SvgElement,
  svg: string,
  viewport: Viewport,
): void => {
  const hasCssGeometry = /transform(-origin)?\s*:|[{;"\s]d\s*:/.test(svg);
  if (hasCssGeometry) return;
  const nodes = getElements(root);
  const { getBounds, getTransform, clearBounds } = createSvgMeasurements(
    svg,
    nodes,
  );
  const references = getReferencedIds(nodes);
  const hasObjectBoundingBox = svg.includes("objectBoundingBox");

  const [x, y, width, height] = viewport;
  const margin = Math.max(width, height) / 100;
  const left = x - margin;
  const top = y - margin;
  const right = x + width + margin;
  const bottom = y + height + margin;

  const containsReference = (node: SvgElement): boolean => {
    const id = node.attributes.get("id");
    if (id && references.has(id)) return true;
    return getChildren(node).some(containsReference);
  };

  const prune = (node: SvgElement, parent: Matrix) => {
    if (unpaintedTags.has(node.tagName)) return;
    const local = getBounds(node);
    if (local) {
      const [x1, y1, x2, y2] = transformBox(local, parent);
      const outside = x2 < left || x1 > right || y2 < top || y1 > bottom;
      if (outside && !containsReference(node)) {
        node.removed = true;
        return;
      }
    }

    if (!isGroup(node)) return;
    if (hasEffect(node, "mask") || hasEffect(node, "filter")) return;
    if (hasObjectBoundingBox && hasEffect(node, "clip-path")) return;

    const matrix = multiplyMatrices(parent, getTransform(node));
    for (const child of getChildren(node)) prune(child, matrix);

    const id = node.attributes.get("id");
    if (id && references.has(id)) clearBounds();
  };

  for (const child of getChildren(root)) prune(child, identity);
  removeUnusedDefinitions(root, nodes);
};

const applySvgStyles = (
  root: SvgElement,
  styles: QuestionBankRawQuestionAnnexAnnotationSvg[],
): void => {
  const nodes = getElements(root);
  for (const style of styles) {
    const classes = Array.isArray(style.class) ? style.class : [style.class];
    const properties = {
      color: style.color,
      fill: style.fill,
      stroke: style.stroke,
      "stroke-width": style.strokeWidth,
      opacity: style.opacity,
    };
    for (const name of classes) {
      const elements = nodes.filter((node) =>
        node.attributes.get("class")?.split(/\s+/).includes(name),
      );
      if (!elements.length) throw new Error(`Unknown SVG class "${name}".`);
      for (const element of elements) {
        if (style.rotation !== undefined) {
          const transform = element.attributes.get("transform") ?? "";
          const rotated = `${transform} rotate(${style.rotation})`.trim();
          element.attributes.set("transform", rotated);
        }
        for (const [key, value] of Object.entries(properties)) {
          if (value !== undefined) element.attributes.set(key, String(value));
        }
      }
    }
  }
};

const createElement = (
  tagName: string,
  values: Record<string, string | number | undefined>,
  children: SvgElement["children"] = [],
): SvgElement => {
  const attributes = new Map<string, string>();
  for (const [name, value] of Object.entries(values)) {
    if (value !== undefined) attributes.set(name, String(value));
  }
  return { tagName, attributes, children };
};

const renderAnnotation = (
  annotation: QuestionBankRawQuestionAnnexAnnotation,
  arrowId: string,
) => {
  if (annotation.type === "text") {
    const { x, y, text, size = 24, rotation, color, weight } = annotation;
    const anchorX = Array.isArray(x) ? x[0] : x;
    return createElement(
      "text",
      {
        x: Array.isArray(x) ? x.join(" ") : x,
        y,
        dy: "0.35em",
        "font-size": size,
        "font-weight": weight,
        "font-family": "Helvetica, Arial, sans-serif",
        "text-anchor": annotation.anchor ?? "start",
        fill: color ?? "#0d33a6",
        transform: rotation
          ? `rotate(${-rotation} ${anchorX} ${y})`
          : undefined,
      },
      [escapeText(text)],
    );
  }
  if (annotation.type === "line") {
    return createElement("line", {
      x1: annotation.from[0],
      y1: annotation.from[1],
      x2: annotation.to[0],
      y2: annotation.to[1],
      stroke: annotation.color ?? "#0d33a6",
      "stroke-width": annotation.width ?? 4,
      "stroke-dasharray": annotation.dash,
      "stroke-linecap": "round",
      "marker-end": annotation.arrow ? `url(#${arrowId})` : undefined,
    });
  }
  if (annotation.type === "path") {
    return createElement("polyline", {
      points: annotation.points.map((point) => point.join(",")).join(" "),
      fill: "none",
      stroke: annotation.color ?? "#0d33a6",
      "stroke-width": annotation.width ?? 4,
      "stroke-linecap": "round",
      "stroke-linejoin": "round",
    });
  }
  if (annotation.type === "circle") {
    return createElement("circle", {
      cx: annotation.x,
      cy: annotation.y,
      r: annotation.r,
      stroke: annotation.stroke,
      fill: annotation.fill ?? "none",
      "stroke-width": annotation.width,
    });
  }
  return createElement("rect", {
    x: annotation.x,
    y: annotation.y,
    width: annotation.width,
    height: annotation.height,
    rx: annotation.radius,
    stroke: annotation.stroke,
    fill: annotation.fill ?? "none",
    "stroke-width": annotation.strokeWidth,
  });
};

const arrowHead = createElement("path", {
  d: "M0 2L10 5L0 8z",
  fill: "context-stroke",
});

const renderArrow = (id: string) =>
  createElement(
    "marker",
    {
      id,
      viewBox: "0 0 10 10",
      refX: "9",
      refY: "5",
      markerWidth: "6",
      markerHeight: "6",
      orient: "auto-start-reverse",
    },
    [arrowHead],
  );

export const generateAnnotatedSvg = ({
  file,
  width,
  height,
  annotations,
  viewport,
}: {
  file?: Buffer;
  width: number;
  height: number;
  annotations: QuestionBankRawQuestionAnnex["annotations"];
  viewport?: Viewport;
}): Buffer => {
  const styles = annotations.filter((a) => a.type === "svg");
  const overlays = annotations.filter((a) => a.type !== "svg");
  if (styles.length && !file) {
    throw new Error("SVG styles require an SVG annex.");
  }

  if (file && !viewport && !annotations.length) return file;

  const svg = file?.toString("utf8") ?? "";
  const [x, y, w, h] = viewport ?? [0, 0, width, height];
  const arrowId = svg.includes("annex-arrow")
    ? `annex-arrow-${svg.length}`
    : "annex-arrow";
  const layer = createElement("g", {
    "text-anchor": "start",
    "font-weight": "normal",
    stroke: "none",
  });
  if (overlays.some((a) => a.type === "line" && a.arrow)) {
    layer.children.push(createElement("defs", {}, [renderArrow(arrowId)]));
  }
  for (const annotation of overlays) {
    layer.children.push(renderAnnotation(annotation, arrowId));
  }

  if (!file) {
    const overlay = createElement(
      "svg",
      {
        xmlns: "http://www.w3.org/2000/svg",
        width,
        height,
        viewBox: `${x} ${y} ${w} ${h}`,
      },
      layer.children,
    );
    return Buffer.from(serializeSvg(overlay));
  }

  const { root, document } = parseSvg(svg);
  if (styles.length) applySvgStyles(root, styles);
  if (!viewport && !overlays.length) return Buffer.from(serializeSvg(document));

  const [boxX = 0, boxY = 0] = parseNumbers(root.attributes.get("viewBox"));
  const area: Viewport = [boxX + x, boxY + y, w, h];
  if (viewport) removeSvgElementsOutsideViewport(root, svg, area);
  root.attributes.set("viewBox", area.join(" "));
  root.attributes.set("width", String(w));
  root.attributes.set("height", String(h));
  root.children.unshift(
    createElement("rect", {
      x: area[0],
      y: area[1],
      width: w,
      height: h,
      fill: "white",
      stroke: "none",
    }),
  );

  if (overlays.length) {
    if (viewport) {
      removeSvgElementsOutsideViewport(layer, serializeSvg(layer), viewport);
    }
    if (boxX || boxY) {
      layer.attributes.set("transform", `translate(${boxX} ${boxY})`);
    }
    root.children.push(layer);
  }
  return Buffer.from(serializeSvg(document));
};
