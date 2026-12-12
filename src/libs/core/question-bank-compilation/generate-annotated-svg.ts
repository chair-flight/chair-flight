import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

type Annotation =
  | {
      type: "text";
      x: number | number[];
      y: number;
      text: string;
      size?: number;
      rotation?: number;
      color?: string;
      weight?: string;
      anchor?: "start" | "middle" | "end";
    }
  | {
      type: "line";
      from: [number, number];
      to: [number, number];
      color?: string;
      width?: number;
      dash?: string;
      arrow?: boolean;
    }
  | {
      type: "circle";
      x: number;
      y: number;
      r: number;
      stroke?: string;
      fill?: string;
      width?: number;
    }
  | {
      type: "path";
      points: [number, number][];
      color?: string;
      width?: number;
    }
  | {
      type: "rect";
      x: number;
      y: number;
      width: number;
      height: number;
      stroke?: string;
      fill?: string;
      strokeWidth?: number;
      radius?: number;
    };

const IMAGE_TYPES: Record<string, string> = {
  jpg: "image/jpeg",
  png: "image/png",
  svg: "image/svg+xml",
  webp: "image/webp",
};

const renderAnnotation = (annotation: Annotation, index: number) => {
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

export const generateAnnotatedSvg = ({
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
  annotations: Annotation[];
  viewport?: [number, number, number, number];
}): string => {
  const isOriginal =
    format === "svg" && annotations.length === 0 && viewport === undefined;
  if (isOriginal) return file.toString("utf8");

  const href = `data:${IMAGE_TYPES[format]};base64,${file.toString("base64")}`;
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
  return renderToStaticMarkup(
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
      createElement("image", { href, width, height }),
      annotations.map(renderAnnotation),
    ),
  );
};
