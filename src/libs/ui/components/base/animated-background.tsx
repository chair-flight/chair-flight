import { useEffect, useRef } from "react";
import type { FC } from "react";

type Point = [number, number];

type Frame = {
  context: CanvasRenderingContext2D;
  width: number;
  height: number;
  view: number;
  time: number;
};

export type AnimatedBackgroundScene =
  | "streamlines"
  | "git"
  | "variants"
  | "runway"
  | "traffic";

const STREAM_DASHES = [220, 24, 40, 24, 8, 24];
const GIT_LANES = [0.12, 0.5, 0.88];
const GIT_PERIOD = 240;
const GIT_SPEED = 36;
const RUNWAY_SPEED = 0.09;

const AIRWAYS: Point[][] = [
  [
    [-0.05, 0.12],
    [0.35, 0.02],
    [0.7, 0.3],
    [1.05, 0.2],
  ],
  [
    [-0.05, 0.86],
    [0.3, 0.96],
    [0.7, 0.7],
    [1.05, 0.8],
  ],
  [
    [-0.05, 0.32],
    [0.3, 0.4],
    [0.7, 0.92],
    [1.05, 0.96],
  ],
  [
    [-0.05, 0.98],
    [0.4, 0.82],
    [0.6, 0.18],
    [1.05, 0.04],
  ],
  [
    [0.14, -0.05],
    [0.2, 0.4],
    [0.3, 0.6],
    [0.34, 1.05],
  ],
  [
    [0.88, -0.05],
    [0.8, 0.4],
    [0.75, 0.7],
    [0.7, 1.05],
  ],
  [
    [-0.05, 0.55],
    [0.4, 0.62],
    [0.6, 0.4],
    [1.05, 0.46],
  ],
];

const FIXES: Point[] = [
  [0, 0.3],
  [0, 0.78],
  [1, 0.22],
  [1, 0.74],
  [4, 0.12],
  [5, 0.9],
  [3, 0.08],
];

const ease = (value: number) => {
  const t = Math.min(Math.max(value, 0), 1);
  return t * t * (3 - 2 * t);
};

const random = (index: number, seed: number) => {
  const value = Math.sin(index * 12.9898 + seed * 78.233) * 43758.5453;
  return value - Math.floor(value);
};

const buildTurbulence = (x: number, time: number, seed: number) =>
  Math.sin(x * 0.021 - time * 2.3 + seed * 1.7) *
    Math.sin(x * 0.007 + time * 1.1 + seed * 0.6) +
  0.5 * Math.sin(x * 0.053 - time * 4.1 + seed * 2.9);

const buildBezier = (curve: Point[], progress: number): Point => {
  const rest = 1 - progress;
  const weights = [
    rest ** 3,
    3 * rest ** 2 * progress,
    3 * rest * progress ** 2,
    progress ** 3,
  ];
  return curve.reduce<Point>(
    (sum, [x, y], index) => [
      sum[0] + x * weights[index],
      sum[1] + y * weights[index],
    ],
    [0, 0],
  );
};

const drawCommit = (context: CanvasRenderingContext2D, [x, y]: Point) => {
  context.save();
  context.globalCompositeOperation = "destination-out";
  context.beginPath();
  context.arc(x, y, 5, 0, Math.PI * 2);
  context.fill();
  context.restore();
  context.beginPath();
  context.arc(x, y, 4.5, 0, Math.PI * 2);
  context.stroke();
};

const drawStreamlines = ({ context, width, height, view, time }: Frame) => {
  const chord = Math.min(
    Math.max(Math.min(width * 0.3, view * 0.42), 170),
    440,
  );
  const unit = chord / 360;
  const leadX = width / 2 - 180 * unit;
  const middle = view * 0.24;
  const leadY = middle - 18 * unit;
  const angle = (6 * Math.PI) / 180;
  const gap = 36;
  const above = Math.ceil(middle / gap) + 2;
  const below = Math.ceil((height - middle) / gap) + 2;
  const xs = Array.from(
    { length: Math.ceil((width + 40) / 8) + 1 },
    (_, index) => index * 8 - 20,
  );

  context.setLineDash(STREAM_DASHES);
  Array.from({ length: above + below }, (_, index) => index - above).forEach(
    (line) => {
      const distance = ((line + 0.5) * gap) / unit;
      const falloff = Math.exp(-Math.abs(distance) / 260);
      const push =
        Math.sign(distance) * 46 * Math.exp(-Math.abs(distance) / 150);
      context.lineWidth = line % 3 === 0 ? 1.5 : 1;
      context.lineDashOffset = -(time * 60) - line * 37;
      context.beginPath();
      xs.forEach((x) => {
        const along = (x - leadX) / unit;
        const hump = Math.exp(-(((along - 180) / 200) ** 2));
        const downwash = 34 * falloff * ease((along - 60) / 520);
        const upwash = -16 * falloff * Math.exp(-(((along + 20) / 110) ** 2));
        const local = distance + push * hump + downwash + upwash;
        const wake =
          22 *
          ease((along - 340) / 380) *
          Math.exp(-(((local - 20) / 110) ** 2));
        const shiver = 1.2 * Math.sin(along * 0.01 - time * 1.5 + line);
        const turbulence = wake * buildTurbulence(along, time, line);
        context.lineTo(x, middle + (local + turbulence + shiver) * unit);
      });
      context.stroke();
    },
  );
  context.setLineDash([]);

  const stations = Array.from({ length: 41 }, (_, index) => (index / 40) ** 2);
  const buildSurface = (sign: number) =>
    stations.map((x): Point => {
      const thickness =
        0.6 *
        (0.2969 * Math.sqrt(x) -
          0.126 * x -
          0.3516 * x ** 2 +
          0.2843 * x ** 3 -
          0.1036 * x ** 4);
      const camber =
        x < 0.4
          ? 0.125 * (0.8 * x - x ** 2)
          : (0.02 / 0.36) * (0.2 + 0.8 * x - x ** 2);
      const px = x * chord;
      const py = -(camber + sign * thickness) * chord;
      return [
        leadX + px * Math.cos(angle) - py * Math.sin(angle),
        leadY + px * Math.sin(angle) + py * Math.cos(angle),
      ];
    });
  context.lineWidth = 1.5;
  context.beginPath();
  [...buildSurface(1).toReversed(), ...buildSurface(-1)].forEach(([x, y]) => {
    context.lineTo(x, y);
  });
  context.closePath();
  context.stroke();
};

const drawGit = ({ context, width, height, time }: Frame) => {
  const shift = time * GIT_SPEED;
  const first = Math.floor((-shift - 600) / GIT_PERIOD);
  const last = Math.ceil((width - shift + 100) / GIT_PERIOD);
  const slots = Array.from({ length: last - first + 1 }, (_, i) => first + i);

  GIT_LANES.forEach((lane, laneIndex) => {
    const trunk = lane * height;
    context.lineWidth = 1.5;
    context.beginPath();
    context.moveTo(0, trunk);
    context.lineTo(width, trunk);
    context.stroke();

    const commits = slots.flatMap((slot): Point[] => {
      const start = slot * GIT_PERIOD + random(slot, laneIndex + 1) * 60;
      const x = start + shift;
      if (random(slot, laneIndex + 11) > 0.72) return [[x + 40, trunk]];
      const length = 160 + random(slot, laneIndex + 21) * 220;
      const side = ((slot % 2) + 2) % 2 ? 1 : -1;
      const branch = trunk + side * 34;
      const end = x + length;
      const count = Math.max(Math.floor((length - 120) / 70), 0);
      context.lineWidth = 1;
      context.beginPath();
      context.moveTo(x, trunk);
      context.bezierCurveTo(x + 30, trunk, x + 30, branch, x + 60, branch);
      context.lineTo(end - 60, branch);
      context.bezierCurveTo(end - 30, branch, end - 30, trunk, end, trunk);
      context.stroke();
      return [
        ...Array.from(
          { length: count + 1 },
          (_, index): Point => [x + 60 + index * 70, branch],
        ),
        [end, trunk],
      ];
    });

    context.lineWidth = 1.5;
    commits
      .filter(([x]) => x > -10 && x < width + 10)
      .forEach((commit) => {
        drawCommit(context, commit);
      });
  });
};

const drawVariants = ({ context, width, height, time }: Frame) => {
  const size = Math.min(Math.max(width * 0.045, 36), 64);
  const centreX = Math.max(width / 2 - Math.min(width * 0.3, 400), size * 1.2);
  const centreY = height * 0.2;
  const corners: Point[] = [
    [centreX, centreY - size],
    [centreX + size * 0.866, centreY + size * 0.5],
    [centreX - size * 0.866, centreY + size * 0.5],
  ];
  const entry: Point = [centreX - size * 0.52, centreY - size * 0.1];
  const exit: Point = [centreX + size * 0.52, centreY - size * 0.1];
  const reach = width * 2;

  context.lineWidth = 1.5;
  context.beginPath();
  corners.forEach(([x, y]) => {
    context.lineTo(x, y);
  });
  context.closePath();
  context.stroke();

  context.setLineDash([60, 18, 12, 18]);
  context.lineDashOffset = -time * 50;
  context.beginPath();
  context.moveTo(-20, entry[1]);
  context.lineTo(...entry);
  context.stroke();
  context.setLineDash([]);

  context.lineWidth = 2;
  context.beginPath();
  context.moveTo(...entry);
  context.lineTo(...exit);
  context.stroke();

  context.lineWidth = 1;
  Array.from({ length: 7 }, (_, index) => index).forEach((ray) => {
    const degrees = -4 + ray * 6 + 0.6 * Math.sin(time * 0.7 + ray);
    const radians = (degrees * Math.PI) / 180;
    context.setLineDash([120 + ray * 14, 16, 10, 16]);
    context.lineDashOffset = -time * 50 - ray * 23;
    context.beginPath();
    context.moveTo(...exit);
    context.lineTo(
      exit[0] + Math.cos(radians) * reach,
      exit[1] + Math.sin(radians) * reach,
    );
    context.stroke();
  });
  context.setLineDash([]);
};

const drawRunway = ({ context, width, height, view, time }: Frame) => {
  const horizon = view * 0.41;
  const centre = width / 2;
  const depth = height - horizon + 30;
  const slope = (width / 2 / (height - horizon)) * 0.58;
  const buildPhase = (step: number, count: number) =>
    (((step / count + time * RUNWAY_SPEED) % 1) + 1) % 1;
  const buildDepth = (phase: number) => horizon + depth * phase ** 2.6;

  context.lineWidth = 1;
  Array.from({ length: 9 }, (_, index) => slope * 1.6 ** index).forEach(
    (spread) => {
      context.beginPath();
      context.moveTo(centre - spread * depth, horizon + depth);
      context.lineTo(centre, horizon);
      context.lineTo(centre + spread * depth, horizon + depth);
      context.stroke();
    },
  );

  Array.from({ length: 9 }, (_, index) => buildPhase(index, 9)).forEach(
    (phase) => {
      const y = buildDepth(phase);
      context.globalAlpha = ease(phase * 5);
      context.beginPath();
      context.moveTo(0, y);
      context.lineTo(width, y);
      context.stroke();
    },
  );

  Array.from({ length: 10 }, (_, index) => buildPhase(index, 10)).forEach(
    (phase) => {
      const top = buildDepth(phase) - horizon;
      const bottom = buildDepth(phase + 0.04) - horizon;
      context.globalAlpha = ease(phase * 6);
      context.beginPath();
      context.moveTo(centre - 0.015 * slope * top, horizon + top);
      context.lineTo(centre + 0.015 * slope * top, horizon + top);
      context.lineTo(centre + 0.015 * slope * bottom, horizon + bottom);
      context.lineTo(centre - 0.015 * slope * bottom, horizon + bottom);
      context.fill();
    },
  );

  Array.from({ length: 8 }, (_, index) => buildPhase(index + 0.5, 8)).forEach(
    (phase) => {
      const offset = buildDepth(phase) - horizon;
      context.globalAlpha = ease(phase * 6);
      [-1.08, 1.08].forEach((side) => {
        context.beginPath();
        context.arc(
          centre + side * slope * offset,
          horizon + offset,
          0.75 + 5 * phase ** 2,
          0,
          Math.PI * 2,
        );
        context.fill();
      });
    },
  );
  context.globalAlpha = 1;
};

const drawTraffic = ({ context, width, height, time }: Frame) => {
  const curves = AIRWAYS.map((airway) =>
    airway.map(([x, y]): Point => [x * width, y * height]),
  );

  context.lineWidth = 1;
  context.setLineDash([2, 7]);
  curves.forEach(([start, first, second, end]) => {
    context.beginPath();
    context.moveTo(...start);
    context.bezierCurveTo(...first, ...second, ...end);
    context.stroke();
  });
  context.setLineDash([]);

  context.lineWidth = 1.25;
  FIXES.forEach(([airway, progress]) => {
    const [x, y] = buildBezier(curves[airway], progress);
    context.beginPath();
    context.moveTo(x, y - 7);
    context.lineTo(x + 6, y + 4);
    context.lineTo(x - 6, y + 4);
    context.closePath();
    context.stroke();
  });

  curves.forEach((curve, airway) => {
    const direction = airway % 2 ? -1 : 1;
    const speed = 0.016 + 0.005 * (airway % 3);
    Array.from({ length: 3 }, (_, index) => index).forEach((aircraft) => {
      const phase = (aircraft / 3 + time * speed + airway * 0.13) % 1;
      const progress = direction > 0 ? phase : 1 - phase;
      const visibility = ease(Math.min(phase, 1 - phase) * 20);
      const trail = Array.from({ length: 13 }, (_, step) =>
        buildBezier(curve, progress - direction * 0.004 * (12 - step)),
      );
      const [x, y] = trail[12];
      const [backX, backY] = trail[11];
      context.lineWidth = 1.5;
      trail.slice(1).forEach((point, step) => {
        context.globalAlpha = visibility * (step / 12) * 0.8;
        context.beginPath();
        context.moveTo(...trail[step]);
        context.lineTo(...point);
        context.stroke();
      });
      context.globalAlpha = visibility;
      context.save();
      context.translate(x, y);
      context.rotate(Math.atan2(y - backY, x - backX));
      context.beginPath();
      context.moveTo(6, 0);
      context.lineTo(-4, 4);
      context.lineTo(-2, 0);
      context.lineTo(-4, -4);
      context.closePath();
      context.fill();
      context.restore();
    });
  });
  context.globalAlpha = 1;
};

const SCENES: Record<AnimatedBackgroundScene, (frame: Frame) => void> = {
  streamlines: drawStreamlines,
  git: drawGit,
  variants: drawVariants,
  runway: drawRunway,
  traffic: drawTraffic,
};

export const AnimatedBackground: FC<{
  scene: AnimatedBackgroundScene;
  className?: string;
}> = ({ scene, className }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    const layer = canvas?.parentElement;
    if (!canvas || !context || !layer) return;
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const frame = { id: 0, visible: false };

    const draw = (now: number) => {
      const ratio = window.devicePixelRatio || 1;
      const width = canvas.clientWidth;
      const pixelWidth = Math.round(width * ratio);
      const pixelHeight = Math.round(canvas.clientHeight * ratio);
      const bleed = Math.max(-layer.offsetTop, 0);
      const height = layer.parentElement?.clientHeight ?? layer.clientHeight;
      const color = getComputedStyle(canvas).color;
      if (canvas.width !== pixelWidth) canvas.width = pixelWidth;
      if (canvas.height !== pixelHeight) canvas.height = pixelHeight;
      context.setTransform(1, 0, 0, 1, 0, 0);
      context.clearRect(0, 0, canvas.width, canvas.height);
      context.setTransform(ratio, 0, 0, ratio, 0, bleed * ratio);
      context.strokeStyle = color;
      context.fillStyle = color;
      context.lineCap = "round";
      context.lineJoin = "round";
      SCENES[scene]({
        context,
        width,
        height,
        view: Math.min(height, window.innerHeight),
        time: query.matches ? 0 : now / 1000,
      });
      if (frame.visible) frame.id = requestAnimationFrame(draw);
    };

    const observer = new IntersectionObserver(([entry]) => {
      frame.visible = entry.isIntersecting;
      cancelAnimationFrame(frame.id);
      frame.id = requestAnimationFrame(draw);
    });
    observer.observe(canvas);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame.id);
    };
  }, [scene]);

  return (
    <div aria-hidden="true" className={className}>
      <canvas ref={canvasRef} className="block size-full" />
    </div>
  );
};
