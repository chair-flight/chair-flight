import { DOMParser, XMLSerializer } from "@xmldom/xmldom";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import sharp from "sharp";
import type { Element } from "@xmldom/xmldom";
import type { QuestionBankRawQuestionAnnex } from "../../schemas/question-bank-raw/question-bank-raw-question-annex.ts";
import type { QuestionBankRawQuestionAnnexAnnotation } from "../../schemas/question-bank-raw/question-bank-raw-question-annex-annotation.ts";

type CroppedImage = {
  data: Buffer;
  x: number;
  y: number;
  width: number;
  height: number;
};

const IMAGE_TYPES: Record<string, string> = {
  jpg: "image/jpeg",
  png: "image/png",
  svg: "image/svg+xml",
  webp: "image/webp",
};

const removeSvgElementsOutsideViewport = (
  svg: string,
  viewport: [number, number, number, number],
): string => {
  const hasCssGeometry = /transform(-origin)?\s*:|[{;"\s]d\s*:/.test(svg);
  const parsed = new DOMParser().parseFromString(svg, "image/svg+xml");
  const root = parsed.documentElement;
  if (!root || hasCssGeometry) return svg;

  const identity = [1, 0, 0, 1, 0, 0];
  const unpainted = new Set([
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
  const segmentSizes: Record<string, number> = {
    m: 2,
    l: 2,
    h: 1,
    v: 1,
    c: 6,
    q: 4,
    z: 0,
  };

  const getNumbers = (text: string | null): number[] => {
    const pattern = /[-+]?(?:\d*\.\d+|\d+\.?)(?:e[-+]?\d+)?/gi;
    return (text?.match(pattern) ?? []).map(Number);
  };
  const getLargest = (pattern: RegExp, minimum: number): number => {
    const values = Array.from(svg.matchAll(pattern), ([, value]) => value);
    return values.reduce((max, value) => Math.max(max, Number(value)), minimum);
  };
  const getChildren = (node: Element): Element[] => {
    const nodes = Array.from(node.childNodes);
    return nodes.filter((child): child is Element => child.nodeType === 1);
  };
  const getAll = (node: Element): Element[] => {
    return [node, ...Array.from(node.getElementsByTagName("*"))];
  };
  const getReferencedIds = (): Set<string> => {
    const values = getAll(root).flatMap((node) => [
      ...Array.from(node.attributes, ({ value }) => value),
      ...(node.tagName === "style" ? [node.textContent ?? ""] : []),
    ]);
    const pattern = /(?:^#|url\(\s*["']?#)([^"')\s]+)/g;
    return new Set(
      values.flatMap((value) =>
        Array.from(value.matchAll(pattern), ([, id]) => id),
      ),
    );
  };
  const multiply = (outer: number[], inner: number[]): number[] => {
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
  const getTransform = (node: Element): number[] => {
    const text = node.getAttribute("transform") ?? "";
    const operations = Array.from(text.matchAll(/(\w+)\s*\(([^)]*)\)/g));
    return operations.reduce((matrix, [, name, values]) => {
      const [p = 0, q, r = 0] = getNumbers(values);
      const s = q ?? 0;
      const angle = (p * Math.PI) / 180;
      const cos = Math.cos(angle);
      const sin = Math.sin(angle);
      const tan = Math.tan(angle);
      const matrices: Record<string, number[]> = {
        matrix: getNumbers(values),
        translate: [1, 0, 0, 1, p, s],
        scale: [p, 0, 0, q ?? p, 0, 0],
        rotate: [
          cos,
          sin,
          -sin,
          cos,
          s - s * cos + r * sin,
          r - s * sin - r * cos,
        ],
        skewX: [1, 0, tan, 1, 0, 0],
        skewY: [1, tan, 0, 1, 0, 0],
      };
      return multiply(matrix, matrices[name] ?? identity);
    }, identity);
  };
  const getBox = (points: number[][], matrix: number[]): number[] => {
    const [a, b, c, d, e, f] = matrix;
    return points.reduce(
      ([left, top, right, bottom], [x, y]) => {
        const movedX = a * x + c * y + e;
        const movedY = b * x + d * y + f;
        return [
          Math.min(left, movedX),
          Math.min(top, movedY),
          Math.max(right, movedX),
          Math.max(bottom, movedY),
        ];
      },
      [Infinity, Infinity, -Infinity, -Infinity],
    );
  };
  const getCorners = ([left, top, right, bottom]: number[]): number[][] => {
    return [
      [left, top],
      [right, top],
      [right, bottom],
      [left, bottom],
    ];
  };
  const getPathPoints = (data: string): number[][] | null => {
    if (/[ast]/i.test(data)) return null;
    const commands = Array.from(data.matchAll(/([mlhvcqz])([^mlhvcqz]*)/gi));
    const segments = commands.flatMap(([, command, text]) => {
      const type = command.toLowerCase();
      const size = segmentSizes[type];
      const values = getNumbers(text);
      if (!size) return [{ type, isRelative: false, values }];
      const count = Math.floor(values.length / size);
      return Array.from({ length: count }, (_, index) => ({
        type: type === "m" && index > 0 ? "l" : type,
        isRelative: command === type,
        values: values.slice(index * size, (index + 1) * size),
      }));
    });
    const pen = segments.reduce(
      (state, { type, isRelative, values }) => {
        const [x, y] = state.at;
        const { box, start } = state;
        if (type === "z") return { box, at: start, start };
        const offsetX = isRelative ? x : 0;
        const offsetY = isRelative ? y : 0;
        const shorthands: Record<string, number[][]> = {
          h: [[values[0] + offsetX, y]],
          v: [[x, values[0] + offsetY]],
        };
        const listed = Array.from({ length: values.length / 2 }, (_, i) => {
          return [values[i * 2] + offsetX, values[i * 2 + 1] + offsetY];
        });
        const pairs = shorthands[type] ?? listed;
        const at = pairs[pairs.length - 1];
        const drawn = type === "m" ? pairs : [state.at, ...pairs];
        const xs = drawn.map(([pointX]) => pointX);
        const ys = drawn.map(([, pointY]) => pointY);
        const nextBox = [
          Math.min(box[0], ...xs),
          Math.min(box[1], ...ys),
          Math.max(box[2], ...xs),
          Math.max(box[3], ...ys),
        ];
        const nextStart = type === "m" ? at : start;
        return { box: nextBox, at, start: nextStart };
      },
      {
        box: [Infinity, Infinity, -Infinity, -Infinity],
        at: [0, 0],
        start: [0, 0],
      },
    );
    return getCorners(pen.box);
  };
  const getPoints = (node: Element): number[][] | null => {
    const get = (name: string): number => Number(node.getAttribute(name) || 0);
    const lengths = ["x", "y", "width", "height", "cx", "cy", "r", "rx", "ry"];
    const lineLengths = ["x1", "y1", "x2", "y2"];
    const hasUnits = [...lengths, ...lineLengths].some((name) =>
      /[a-z%]\s*$/i.test(node.getAttribute(name) ?? ""),
    );
    const tag = node.tagName;
    const isBox = tag === "rect" || tag === "image";
    const hasSize = node.hasAttribute("width") && node.hasAttribute("height");
    if (hasUnits || (isBox && !hasSize)) return null;
    if (tag === "path") return getPathPoints(node.getAttribute("d") ?? "");

    if (tag === "text") {
      const nodes = getAll(node);
      if (nodes.some((child) => child.tagName === "textPath")) return null;
      const read = (name: string): number[] => {
        return nodes.flatMap((child) => getNumbers(child.getAttribute(name)));
      };
      const xs = read("x").length ? read("x") : [0];
      const ys = read("y").length ? read("y") : [0];
      const shifts = [...read("dx"), ...read("dy")];
      const shift = shifts.reduce((total, value) => total + Math.abs(value), 0);
      const reach = ((node.textContent?.length ?? 0) + 1) * fontSize + shift;
      return [
        [Math.min(...xs) - reach, Math.min(...ys) - reach],
        [Math.max(...xs) + reach, Math.max(...ys) + reach],
      ];
    }

    const points = getNumbers(node.getAttribute("points"));
    const pairs = Array.from(
      { length: Math.floor(points.length / 2) },
      (_, i) => {
        return [points[i * 2], points[i * 2 + 1]];
      },
    );
    const [x, y, cx, cy] = [get("x"), get("y"), get("cx"), get("cy")];
    const rx = tag === "circle" ? get("r") : get("rx");
    const ry = tag === "circle" ? get("r") : get("ry");
    const shapes: Record<string, number[][]> = {
      rect: [
        [x, y],
        [x + get("width"), y + get("height")],
      ],
      image: [
        [x, y],
        [x + get("width"), y + get("height")],
      ],
      circle: [
        [cx - rx, cy - ry],
        [cx + rx, cy + ry],
      ],
      ellipse: [
        [cx - rx, cy - ry],
        [cx + rx, cy + ry],
      ],
      line: [
        [get("x1"), get("y1")],
        [get("x2"), get("y2")],
      ],
      polyline: pairs,
      polygon: pairs,
    };
    return shapes[tag] ?? null;
  };
  const getBounds = (node: Element, seen: Element[]): number[] | null => {
    const style = node.getAttribute("style") ?? "";
    const isUnknown = ["filter", "vector-effect"].some(
      (name) => node.hasAttribute(name) || style.includes(name),
    );
    if (isUnknown || seen.includes(node)) return null;

    const matrix = getTransform(node);
    const tag = node.tagName;
    if (tag === "g" || tag === "a") {
      const painted = getChildren(node).filter(
        (c) => !unpainted.has(c.tagName),
      );
      const boxes = painted.map((child) => getBounds(child, [...seen, node]));
      if (boxes.some((box) => box === null)) return null;
      return getBox((boxes as number[][]).flatMap(getCorners), matrix);
    }
    if (tag === "use") {
      const href =
        node.getAttribute("href") ?? node.getAttribute("xlink:href") ?? "";
      const target = ids.get(href.slice(1));
      const box = target && getBounds(target, [...seen, node]);
      if (!box) return null;
      const x = Number(node.getAttribute("x") || 0);
      const y = Number(node.getAttribute("y") || 0);
      return getBox(getCorners(box), multiply(matrix, [1, 0, 0, 1, x, y]));
    }

    const points = getPoints(node);
    if (!points) return null;
    const [left, top, right, bottom] = getBox(points, identity);
    const padded = [left - pad, top - pad, right + pad, bottom + pad];
    return getBox(getCorners(padded), matrix);
  };

  const stroke = getLargest(/stroke-width\s*[:=]\s*"?\s*([\d.]+)/g, 1);
  const markerSize = getLargest(/marker(?:Width|Height)="([\d.]+)"/g, 3);
  const pad = 4 * stroke * markerSize;
  const fontPattern =
    /(?:font(?:-size)?|letter-spacing)\s*[:=]\s*"?[^;}"]*?([\d.]+)/g;
  const fontSize = getLargest(fontPattern, 16);
  const ids = new Map(
    getAll(root).map((node) => [node.getAttribute("id") ?? "", node]),
  );
  const referencedIds = getReferencedIds();
  const effects = ["mask", "filter"];
  const wholeEffects = svg.includes("objectBoundingBox")
    ? [...effects, "clip-path"]
    : effects;
  const [x, y, width, height] = viewport;
  const margin = Math.max(width, height) / 100;
  const [left, top] = [x - margin, y - margin];
  const [right, bottom] = [x + width + margin, y + height + margin];

  const removeOutside = (node: Element, matrix: number[]): void => {
    if (unpainted.has(node.tagName)) return;
    const bounds = getBounds(node, []);
    const box = bounds && getBox(getCorners(bounds), matrix);
    const isOutside =
      box !== null &&
      (box[2] < left || box[0] > right || box[3] < top || box[1] > bottom);
    const isReferenced = getAll(node).some((child) =>
      referencedIds.has(child.getAttribute("id") ?? ""),
    );
    if (isOutside && !isReferenced) {
      node.parentNode?.removeChild(node);
      return;
    }

    const style = node.getAttribute("style") ?? "";
    const isGroup = node.tagName === "g" || node.tagName === "a";
    const isMeasuredAsWhole = wholeEffects.some(
      (name) => node.hasAttribute(name) || style.includes(name),
    );
    if (!isGroup || isMeasuredAsWhole) return;
    const childMatrix = multiply(matrix, getTransform(node));
    for (const child of getChildren(node)) removeOutside(child, childMatrix);
  };
  const removeUnusedDefinitions = (): void => {
    const usedIds = getReferencedIds();
    const definitions = Array.from(root.getElementsByTagName("defs"));
    const unused = definitions
      .flatMap(getChildren)
      .filter((definition) =>
        getAll(definition).every(
          (node) =>
            node.tagName !== "style" &&
            !usedIds.has(node.getAttribute("id") ?? ""),
        ),
      );
    for (const definition of unused) {
      definition.parentNode?.removeChild(definition);
    }
    if (unused.length > 0) removeUnusedDefinitions();
  };

  for (const child of getChildren(root)) removeOutside(child, identity);
  removeUnusedDefinitions();
  return new XMLSerializer().serializeToString(parsed);
};

const cropImage = async (
  file: Buffer,
  format: string,
  width: number,
  height: number,
  viewport?: [number, number, number, number],
): Promise<CroppedImage> => {
  if (!viewport) return { data: file, x: 0, y: 0, width, height };
  if (format === "svg") {
    const svg = file.toString("utf8");
    const viewBox = svg.match(/viewBox="([^"]+)"/)?.[1].split(/[\s,]+/);
    const [boxX = 0, boxY = 0] = (viewBox ?? []).map(Number);
    const [x, y, cropWidth, cropHeight] = viewport;
    const area: [number, number, number, number] = [
      boxX + x,
      boxY + y,
      cropWidth,
      cropHeight,
    ];
    const cropped = removeSvgElementsOutsideViewport(svg, area);
    return { data: Buffer.from(cropped), x: 0, y: 0, width, height };
  }

  const [left, top, cropWidth, cropHeight] = viewport;
  const metadata = await sharp(file).metadata();
  const x = Math.max(0, Math.floor(left));
  const y = Math.max(0, Math.floor(top));
  const right = Math.min(metadata.width, Math.ceil(left + cropWidth));
  const bottom = Math.min(metadata.height, Math.ceil(top + cropHeight));
  const area = { left: x, top: y, width: right - x, height: bottom - y };
  const image = sharp(file).extract(area).keepIccProfile();
  if (format === "webp") image.webp({ lossless: true });
  if (format === "jpg") image.jpeg({ quality: 95 });
  const data = await image.toBuffer();
  return { data, x, y, width: area.width, height: area.height };
};

const renderAnnotation = (
  annotation: QuestionBankRawQuestionAnnexAnnotation,
  index: number,
) => {
  if (annotation.type === "text") {
    const { x, y, text, size = 24, rotation, color, weight } = annotation;
    const anchorX = Array.isArray(x) ? x[0] : x;
    return createElement(
      "text",
      {
        key: index,
        x: Array.isArray(x) ? x.join(" ") : x,
        y,
        dy: "0.35em",
        fontSize: size,
        fontWeight: weight,
        fontFamily: "Helvetica, Arial, sans-serif",
        textAnchor: annotation.anchor ?? "start",
        fill: color ?? "#0d33a6",
        transform: rotation
          ? `rotate(${-rotation} ${anchorX} ${y})`
          : undefined,
      },
      text,
    );
  }
  if (annotation.type === "line") {
    return createElement("line", {
      key: index,
      x1: annotation.from[0],
      y1: annotation.from[1],
      x2: annotation.to[0],
      y2: annotation.to[1],
      stroke: annotation.color ?? "#0d33a6",
      strokeWidth: annotation.width ?? 4,
      strokeDasharray: annotation.dash,
      strokeLinecap: "round",
      markerEnd: annotation.arrow ? "url(#arrow)" : undefined,
    });
  }
  if (annotation.type === "path") {
    return createElement("polyline", {
      key: index,
      points: annotation.points.map((point) => point.join(",")).join(" "),
      fill: "none",
      stroke: annotation.color ?? "#0d33a6",
      strokeWidth: annotation.width ?? 4,
      strokeLinecap: "round",
      strokeLinejoin: "round",
    });
  }
  if (annotation.type === "circle") {
    return createElement("circle", {
      key: index,
      cx: annotation.x,
      cy: annotation.y,
      r: annotation.r,
      stroke: annotation.stroke,
      fill: annotation.fill ?? "none",
      strokeWidth: annotation.width,
    });
  }
  return createElement("rect", {
    key: index,
    x: annotation.x,
    y: annotation.y,
    width: annotation.width,
    height: annotation.height,
    rx: annotation.radius,
    stroke: annotation.stroke,
    fill: annotation.fill ?? "none",
    strokeWidth: annotation.strokeWidth,
  });
};

export const generateAnnotatedSvg = async ({
  file,
  format,
  width,
  height,
  annotations,
  viewport,
}: {
  file: Buffer;
  format: string;
  width: number;
  height: number;
  annotations: QuestionBankRawQuestionAnnex["annotations"];
  viewport?: [number, number, number, number];
}): Promise<string> => {
  const styles = annotations.filter((a) => a.type === "svg");
  const overlays = annotations.filter((a) => a.type !== "svg");
  const isSvg = format === "svg";
  const hasStyles = styles.length > 0;
  if (hasStyles && !isSvg) throw new Error("SVG styles require an SVG annex.");

  const document = hasStyles
    ? new DOMParser().parseFromString(file.toString("utf8"), "image/svg+xml")
    : undefined;
  if (document) {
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
        const elements = Array.from(document.getElementsByClassName(name));
        if (!elements.length) throw new Error(`Unknown SVG class "${name}".`);
        for (const element of elements) {
          if (style.rotation !== undefined) {
            const transform = element.getAttribute("transform") ?? "";
            const rotated = `${transform} rotate(${style.rotation})`.trim();
            element.setAttribute("transform", rotated);
          }
          for (const [key, value] of Object.entries(properties)) {
            if (value !== undefined) element.setAttribute(key, String(value));
          }
        }
      }
    }
  }

  const source = document
    ? Buffer.from(new XMLSerializer().serializeToString(document))
    : file;
  const standalone = isSvg && !overlays.length && !viewport;
  if (standalone) return source.toString("utf8");

  const image = await cropImage(source, format, width, height, viewport);
  const base64 = image.data.toString("base64");
  const href = `data:${IMAGE_TYPES[format]};base64,${base64}`;
  const arrowHead = createElement("path", {
    d: "M0 2L10 5L0 8z",
    fill: "context-stroke",
  });
  const arrow = createElement(
    "marker",
    {
      id: "arrow",
      viewBox: "0 0 10 10",
      refX: "9",
      refY: "5",
      markerWidth: "6",
      markerHeight: "6",
      orient: "auto-start-reverse",
    },
    arrowHead,
  );
  const [x, y, viewportWidth, viewportHeight] = viewport ?? [
    0,
    0,
    width,
    height,
  ];
  const markup = renderToStaticMarkup(
    createElement(
      "svg",
      {
        xmlns: "http://www.w3.org/2000/svg",
        width: viewportWidth,
        height: viewportHeight,
        viewBox: `${x} ${y} ${viewportWidth} ${viewportHeight}`,
        role: "img",
        "aria-label": "Annex",
      },
      createElement("rect", {
        x,
        y,
        width: viewportWidth,
        height: viewportHeight,
        fill: "white",
      }),
      createElement("defs", null, arrow),
      createElement("image", {
        href,
        x: image.x || undefined,
        y: image.y || undefined,
        width: image.width,
        height: image.height,
      }),
      overlays.map(renderAnnotation),
    ),
  );
  if (!viewport) return markup;
  return removeSvgElementsOutsideViewport(markup, viewport);
};
