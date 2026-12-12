import { useEffect, useEffectEvent, useRef, useState } from "react";
import { useAnnexDimensions } from "../../hooks/use-annex-dimensions";
import { useKeyboardShortcuts } from "../../hooks/use-keyboard-shortcuts";
import { cn } from "../../utils/cn";
import { AnnexCanvas } from "../base/annex-canvas";
import { ButtonIcon } from "../base/button-icon";
import { ArrowDownIcon } from "../icons/arrow-down-icon";
import { CircleIcon } from "../icons/circle-icon";
import { CloseIcon } from "../icons/close-icon";
import { ExternalLinkIcon } from "../icons/external-link-icon";
import { FitIcon } from "../icons/fit-icon";
import { HandIcon } from "../icons/hand-icon";
import { LineIcon } from "../icons/line-icon";
import { PencilIcon } from "../icons/pencil-icon";
import { TrashIcon } from "../icons/trash-icon";
import { UndoIcon } from "../icons/undo-icon";
import { ZoomInIcon } from "../icons/zoom-in-icon";
import { ZoomOutIcon } from "../icons/zoom-out-icon";
import type { FC } from "react";
import type { QuestionBankRawQuestionAnnexAnnotation as Annotation } from "../../../schemas/question-bank-raw/question-bank-raw-question-annex-annotation";

type Tool = "hand" | "pencil" | "line" | "circle";

const MAX_SCALE = 12;
const MAX_CANVAS_SIDE = 3072;
const DRAWING_COLORS = [
  { name: "Red", value: "#e11d48" },
  { name: "Green", value: "#16a34a" },
  { name: "Blue", value: "#2563eb" },
] as const;
const DRAWING_WIDTH_IN_PIXELS = 3;
const VIEW_MARGIN_IN_PIXELS = 8;

const paintRegion = (
  canvas: HTMLCanvasElement,
  image: HTMLImageElement,
  x: number,
  y: number,
  width: number,
  height: number,
  density: number,
) => {
  const context = canvas.getContext("2d");
  if (!context) return false;
  const ratio = Math.min(density, MAX_CANVAS_SIDE / Math.max(width, height));
  canvas.width = Math.max(1, Math.round(width * ratio));
  canvas.height = Math.max(1, Math.round(height * ratio));
  context.fillStyle = "white";
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.drawImage(
    image,
    x,
    y,
    width,
    height,
    0,
    0,
    canvas.width,
    canvas.height,
  );
  return true;
};

const TOOLS = [
  { tool: "hand", label: "Move", icon: HandIcon },
  { tool: "pencil", label: "Pencil", icon: PencilIcon },
  { tool: "line", label: "Line", icon: LineIcon },
  { tool: "circle", label: "Circle", icon: CircleIcon },
] as const;

type Point = [number, number];

const snapPoint = (origin: Point, point: Point): Point => {
  const deltaX = point[0] - origin[0];
  const deltaY = point[1] - origin[1];
  const step = Math.PI / 4;
  const angle = Math.round(Math.atan2(deltaY, deltaX) / step) * step;
  const length = Math.hypot(deltaX, deltaY);
  return [
    origin[0] + length * Math.cos(angle),
    origin[1] + length * Math.sin(angle),
  ];
};

const buildDraft = (
  tool: Tool,
  points: Point[],
  width: number,
  color: string,
  straightTo?: Point,
): Annotation | undefined => {
  const first = points[0];
  const last = straightTo ?? points[points.length - 1];
  if (!first || !last || tool === "hand") return undefined;
  if (tool === "line" || (tool === "pencil" && straightTo)) {
    return { type: "line", from: first, to: last, color, width };
  }
  if (tool === "pencil") {
    if (points.length < 2) return undefined;
    return { type: "path", points, color, width };
  }
  return {
    type: "circle",
    x: first[0],
    y: first[1],
    r: Math.hypot(last[0] - first[0], last[1] - first[1]),
    stroke: color,
    width,
  };
};

const saveFile = (url: string, name: string) => {
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  link.click();
};

const downloadAnnex = async (
  svg: SVGSVGElement | null | undefined,
  src: string,
  annotated: boolean,
) => {
  const fileName = src.split("/").pop() ?? "annex";
  if (!svg || !annotated) {
    saveFile(src, fileName);
    return;
  }
  const standalone = svg.cloneNode(true) as SVGSVGElement;
  const [, , width, height] = (standalone.getAttribute("viewBox") ?? "")
    .split(" ")
    .map(Number);
  standalone.setAttribute("xmlns", "http://www.w3.org/2000/svg");
  standalone.setAttribute("width", String(width));
  standalone.setAttribute("height", String(height));
  standalone.removeAttribute("class");
  const baseResponse = await fetch(src);
  if (!baseResponse.ok) {
    saveFile(src, fileName);
    return;
  }
  const baseBlob = await baseResponse.blob();
  const baseUrl = await new Promise<string>((resolve) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.readAsDataURL(baseBlob);
  });
  standalone.querySelector("image")?.setAttribute("href", baseUrl);
  const markup = new XMLSerializer().serializeToString(standalone);
  const url = URL.createObjectURL(
    new Blob([markup], { type: "image/svg+xml" }),
  );
  saveFile(url, `${fileName.replace(/\.[^.]+$/, "")}-annotated.svg`);
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
};

export const QuestionAnnexViewer: FC<{
  href: string;
  width?: number;
  height?: number;
  editable?: boolean;
  annotations?: Annotation[];
  drawings?: Annotation[];
  onDrawingsChange?: (drawings: Annotation[]) => void;
  onClose?: () => void;
  className?: string;
}> = ({
  className,
  href,
  width,
  height,
  editable: editableProp = false,
  annotations = [],
  drawings = [],
  onDrawingsChange,
  onClose,
}) => {
  const [selectedTool, setTool] = useState<Tool>("hand");
  const [view, setView] = useState({ scale: 1, x: 0, y: 0 });
  const [viewport, setViewport] = useState({ width: 0, height: 0 });
  const [color, setColor] = useState<string>(DRAWING_COLORS[0].value);
  const [drawing, setDrawing] = useState<{
    points: Point[];
    width: number;
    straightTo?: Point;
  }>();
  const [panning, setPanning] = useState(false);
  const viewportRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const overviewRef = useRef<HTMLCanvasElement>(null);
  const detailRef = useRef<HTMLCanvasElement>(null);
  const [cache, setCache] = useState<{
    src: string;
    image: HTMLImageElement;
  }>();
  const panStartRef = useRef({ pointerX: 0, pointerY: 0, x: 0, y: 0 });
  const pointersRef = useRef(new Map<number, { x: number; y: number }>());
  const pinchRef = useRef<{
    distance: number;
    midX: number;
    midY: number;
    view: { scale: number; x: number; y: number };
  }>(undefined);
  const gestureEndedRef = useRef(false);
  const editable = editableProp && Boolean(onDrawingsChange);
  const hrefSegments = href.split("/");
  const annexId = hrefSegments.pop()?.replace(/\.[^.]+$/, "") ?? "";
  const questionBank = hrefSegments.pop() ?? "";
  const extractQuery = new URLSearchParams(
    [
      annotations.length > 0
        ? ["annotations", JSON.stringify(annotations)]
        : undefined,
      editable ? ["editable", "true"] : undefined,
    ].filter((entry): entry is [string, string] => entry !== undefined),
  ).toString();
  const tool = editable ? selectedTool : "hand";
  const src = href;
  const dimensions = useAnnexDimensions(src, { width, height });
  const addDrawing = (drawing: Annotation) =>
    onDrawingsChange?.([...drawings, drawing]);
  const undoDrawing = () => onDrawingsChange?.(drawings.slice(0, -1));
  const clearDrawings = () => onDrawingsChange?.([]);

  useKeyboardShortcuts({ "mod+z": undoDrawing });

  const fitScale = dimensions
    ? Math.min(
        (viewport.width - VIEW_MARGIN_IN_PIXELS * 2) / dimensions.width,
        (viewport.height - VIEW_MARGIN_IN_PIXELS * 2) / dimensions.height,
      )
    : 0;
  const fittedWidth = dimensions ? dimensions.width * fitScale : 0;
  const fittedHeight = dimensions ? dimensions.height * fitScale : 0;
  const baseLeft = (viewport.width - fittedWidth) / 2;
  const baseTop = (viewport.height - fittedHeight) / 2;
  const cachedImage = cache?.src === src ? cache.image : undefined;
  const hasSurface = fittedWidth > 0 && fittedHeight > 0;

  useEffect(() => {
    const canvas = overviewRef.current;
    if (!canvas || !hasSurface || !/\.svg($|[?#])/i.test(src)) return;
    const image = new Image();
    image.onload = () => {
      const { naturalWidth: w, naturalHeight: h } = image;
      if (!w || !h) return;
      const density = Math.min(3, MAX_CANVAS_SIDE / Math.max(w, h));
      if (paintRegion(canvas, image, 0, 0, w, h, density)) {
        setCache({ src, image });
      }
    };
    image.src = src;
    return () => {
      image.onload = null;
      setCache(undefined);
    };
  }, [src, hasSurface]);

  useEffect(() => {
    const detail = detailRef.current;
    if (!detail || !cachedImage || !hasSurface) return;
    const { naturalWidth: w, naturalHeight: h } = cachedImage;
    const width = fittedWidth * view.scale;
    const height = fittedHeight * view.scale;
    const density = (width * window.devicePixelRatio) / w;
    if (width * window.devicePixelRatio <= (overviewRef.current?.width ?? 0)) {
      detail.hidden = true;
      return;
    }
    const timer = window.setTimeout(() => {
      const left = baseLeft + view.x;
      const top = baseTop + view.y;
      const x = Math.max(0, -left / width);
      const y = Math.max(0, -top / height);
      const dx = Math.min(1, (viewport.width - left) / width) - x;
      const dy = Math.min(1, (viewport.height - top) / height) - y;
      if (dx <= 0 || dy <= 0) return;
      const painted = paintRegion(
        detail,
        cachedImage,
        x * w,
        y * h,
        dx * w,
        dy * h,
        density,
      );
      if (!painted) return;
      detail.style.left = `${100 * x}%`;
      detail.style.top = `${100 * y}%`;
      detail.style.width = `${100 * dx}%`;
      detail.style.height = `${100 * dy}%`;
      detail.hidden = false;
    }, 140);
    return () => window.clearTimeout(timer);
  }, [
    cachedImage,
    hasSurface,
    view,
    viewport,
    fittedWidth,
    fittedHeight,
    baseLeft,
    baseTop,
  ]);
  const draft = drawing
    ? buildDraft(tool, drawing.points, drawing.width, color, drawing.straightTo)
    : undefined;

  const zoomAt = (factor: number, pointX: number, pointY: number) =>
    setView((current) => {
      const scale = Math.min(MAX_SCALE, Math.max(1, current.scale * factor));
      if (scale === 1) return { scale, x: 0, y: 0 };
      const localX = pointX - baseLeft;
      const localY = pointY - baseTop;
      const ratio = scale / current.scale;
      return {
        scale,
        x: localX - ratio * (localX - current.x),
        y: localY - ratio * (localY - current.y),
      };
    });

  const zoomAtCenter = (factor: number) =>
    zoomAt(factor, viewport.width / 2, viewport.height / 2);

  const zoomOnWheel = useEffectEvent((event: WheelEvent) => {
    event.preventDefault();
    const bounds = viewportRef.current?.getBoundingClientRect();
    if (!bounds) return;
    const speed = event.ctrlKey ? 0.01 : 0.0015;
    zoomAt(
      Math.exp(-event.deltaY * speed),
      event.clientX - bounds.left,
      event.clientY - bounds.top,
    );
  });

  useEffect(() => {
    const element = viewportRef.current;
    if (!element) return;
    const observer = new ResizeObserver(([entry]) =>
      setViewport({
        width: entry.contentRect.width,
        height: entry.contentRect.height,
      }),
    );
    observer.observe(element);
    const handleWheel = (event: WheelEvent) => zoomOnWheel(event);
    element.addEventListener("wheel", handleWheel, { passive: false });
    return () => {
      observer.disconnect();
      element.removeEventListener("wheel", handleWheel);
    };
  }, []);

  const readImagePoint = (clientX: number, clientY: number) => {
    const bounds = contentRef.current?.getBoundingClientRect();
    if (!bounds || !dimensions) return undefined;
    return {
      point: [
        ((clientX - bounds.left) / bounds.width) * dimensions.width,
        ((clientY - bounds.top) / bounds.height) * dimensions.height,
      ] as Point,
      width: (DRAWING_WIDTH_IN_PIXELS * dimensions.width) / bounds.width,
    };
  };

  return (
    <div
      className={cn(
        "flex min-h-0 flex-col bg-canvas",
        !className && "h-[min(calc(100dvh-1rem),1080px)]",
        !className && "w-[min(calc(100vw-1rem),1920px)]",
        className,
      )}
    >
      <div
        className={cn(
          "flex h-12 flex-none items-center gap-1 overflow-x-auto",
          "border-b border-rule bg-paper px-2",
        )}
      >
        {editable && (
          <>
            {TOOLS.map(({ tool: toolName, label, icon: Icon }) => (
              <ButtonIcon
                key={toolName}
                label={label}
                active={tool === toolName}
                onClick={() => setTool(toolName)}
              >
                <Icon />
              </ButtonIcon>
            ))}
            <div className="mx-1 h-5 w-px flex-none bg-rule" />
            <div className="flex flex-none items-center gap-3 px-2">
              {DRAWING_COLORS.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  aria-label={option.name}
                  title={option.name}
                  aria-pressed={color === option.value}
                  onClick={() => setColor(option.value)}
                  className={cn(
                    "size-5 flex-none cursor-pointer rounded-full border-0",
                    color === option.value &&
                      "ring-2 ring-ink ring-offset-2 ring-offset-paper",
                  )}
                  style={{ backgroundColor: option.value }}
                />
              ))}
            </div>
            <div className="mx-1 h-5 w-px flex-none bg-rule" />
            <ButtonIcon
              label="Undo last drawing"
              disabled={drawings.length === 0}
              onClick={undoDrawing}
            >
              <UndoIcon />
            </ButtonIcon>
            <ButtonIcon
              label="Clear drawings"
              disabled={drawings.length === 0}
              onClick={clearDrawings}
            >
              <TrashIcon />
            </ButtonIcon>
            <div className="mx-1 h-5 w-px flex-none bg-rule" />
          </>
        )}
        <ButtonIcon
          label="Zoom out"
          disabled={view.scale <= 1}
          onClick={() => zoomAtCenter(1 / 1.5)}
        >
          <ZoomOutIcon />
        </ButtonIcon>
        <span className="w-10 flex-none text-center text-xs tabular-nums">
          {Math.round(view.scale * 100)}%
        </span>
        <ButtonIcon
          label="Zoom in"
          disabled={view.scale >= MAX_SCALE}
          onClick={() => zoomAtCenter(1.5)}
        >
          <ZoomInIcon />
        </ButtonIcon>
        <ButtonIcon
          label="Fit to screen"
          disabled={view.scale === 1}
          onClick={() => setView({ scale: 1, x: 0, y: 0 })}
        >
          <FitIcon />
        </ButtonIcon>
        <div className="mx-1 h-5 w-px flex-none bg-rule" />
        <ButtonIcon
          label="Download"
          onClick={() =>
            downloadAnnex(
              contentRef.current?.querySelector("svg"),
              src,
              annotations.length + drawings.length > 0,
            )
          }
        >
          <ArrowDownIcon />
        </ButtonIcon>
        {onClose && (
          <ButtonIcon
            label="Open in new window"
            onClick={() =>
              window.open(
                `/question-banks/${questionBank}/annex/${annexId}${extractQuery ? `?${extractQuery}` : ""}`,
                "_blank",
              )
            }
          >
            <ExternalLinkIcon />
          </ButtonIcon>
        )}
        {onClose && (
          <ButtonIcon label="Close" className="ml-auto" onClick={onClose}>
            <CloseIcon />
          </ButtonIcon>
        )}
      </div>
      <div
        ref={viewportRef}
        className={cn(
          "relative min-h-0 flex-1 touch-none select-none overflow-hidden",
          tool === "hand"
            ? panning
              ? "cursor-grabbing"
              : "cursor-grab"
            : "cursor-crosshair",
        )}
        onPointerDown={(event) => {
          event.currentTarget.setPointerCapture(event.pointerId);
          const pointers = pointersRef.current;
          pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
          if (pointers.size >= 2) {
            const [first, second] = [...pointers.values()];
            const bounds = event.currentTarget.getBoundingClientRect();
            pinchRef.current = {
              distance: Math.hypot(first.x - second.x, first.y - second.y) || 1,
              midX: (first.x + second.x) / 2 - bounds.left,
              midY: (first.y + second.y) / 2 - bounds.top,
              view,
            };
            gestureEndedRef.current = true;
            setDrawing(undefined);
            setPanning(false);
            return;
          }
          if (tool === "hand") {
            panStartRef.current = {
              pointerX: event.clientX,
              pointerY: event.clientY,
              x: view.x,
              y: view.y,
            };
            setPanning(true);
            return;
          }
          const start = readImagePoint(event.clientX, event.clientY);
          if (start) setDrawing({ points: [start.point], width: start.width });
        }}
        onPointerMove={(event) => {
          const pointers = pointersRef.current;
          if (pointers.has(event.pointerId)) {
            pointers.set(event.pointerId, {
              x: event.clientX,
              y: event.clientY,
            });
          }
          const pinch = pinchRef.current;
          if (pinch && pointers.size >= 2) {
            const [first, second] = [...pointers.values()];
            const bounds = event.currentTarget.getBoundingClientRect();
            const midX = (first.x + second.x) / 2 - bounds.left;
            const midY = (first.y + second.y) / 2 - bounds.top;
            const scale = Math.min(
              MAX_SCALE,
              Math.max(
                1,
                (pinch.view.scale *
                  Math.hypot(first.x - second.x, first.y - second.y)) /
                  pinch.distance,
              ),
            );
            const anchorX =
              (pinch.midX - baseLeft - pinch.view.x) / pinch.view.scale;
            const anchorY =
              (pinch.midY - baseTop - pinch.view.y) / pinch.view.scale;
            setView(
              scale === 1
                ? { scale, x: 0, y: 0 }
                : {
                    scale,
                    x: midX - baseLeft - scale * anchorX,
                    y: midY - baseTop - scale * anchorY,
                  },
            );
            return;
          }
          if (gestureEndedRef.current) return;
          if (panning) {
            const start = panStartRef.current;
            setView((current) => ({
              ...current,
              x: start.x + event.clientX - start.pointerX,
              y: start.y + event.clientY - start.pointerY,
            }));
            return;
          }
          if (!drawing) return;
          const next = readImagePoint(event.clientX, event.clientY);
          const origin = drawing.points[0];
          if (!next || !origin) return;
          const straight = event.shiftKey;
          if (tool === "pencil") {
            setDrawing(
              straight
                ? { ...drawing, straightTo: snapPoint(origin, next.point) }
                : {
                    width: drawing.width,
                    points: [...drawing.points, next.point],
                  },
            );
            return;
          }
          setDrawing({
            width: drawing.width,
            points: [
              origin,
              straight && tool === "line"
                ? snapPoint(origin, next.point)
                : next.point,
            ],
          });
        }}
        onPointerUp={(event) => {
          const pointers = pointersRef.current;
          pointers.delete(event.pointerId);
          if (pointers.size < 2) pinchRef.current = undefined;
          if (pointers.size === 0 && gestureEndedRef.current) {
            gestureEndedRef.current = false;
            return;
          }
          if (gestureEndedRef.current) return;
          setPanning(false);
          if (draft) addDrawing(draft);
          setDrawing(undefined);
        }}
        onPointerCancel={(event) => {
          pointersRef.current.delete(event.pointerId);
          pinchRef.current = undefined;
          if (pointersRef.current.size === 0) gestureEndedRef.current = false;
          setPanning(false);
          setDrawing(undefined);
        }}
      >
        {dimensions && viewport.width > 0 && (
          <div
            ref={contentRef}
            className="absolute origin-top-left will-change-transform"
            style={{
              left: baseLeft,
              top: baseTop,
              width: fittedWidth,
              height: fittedHeight,
              transform: `translate(${view.x}px, ${view.y}px) scale(${view.scale})`,
            }}
          >
            <canvas
              ref={overviewRef}
              hidden={!cachedImage}
              className="absolute inset-0 size-full"
            />
            <canvas
              ref={detailRef}
              key={src}
              hidden
              className="absolute pointer-events-none"
            />
            <AnnexCanvas
              href={src}
              width={dimensions.width}
              height={dimensions.height}
              annotations={annotations}
              drawings={drawings}
              draft={draft}
              className={cn(
                "pointer-events-none relative size-full",
                cachedImage && "bg-transparent! [&>image]:hidden",
              )}
            />
          </div>
        )}
      </div>
    </div>
  );
};
