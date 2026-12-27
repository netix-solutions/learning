import { callNative, isNativeApp } from "@/lib/native-app";

/**
 * Paper confetti drawn on one shared canvas above everything else, open dialogs
 * included. Pieces have weight, slow down in the air and tumble, and the canvas
 * goes away when the last one lands. Nothing runs between bursts.
 */
const COLORS = ["#5cd4ff", "#2348e8", "#ffc91f", "#ff9ac2", "#b5a3ff", "#63e2a0", "#ff8a5c"];
type Piece = { x: number; y: number; vx: number; vy: number; size: number; long: number; color: string; shape: 0 | 1 | 2; angle: number; spin: number; flip: number; flipSpeed: number; age: number; life: number };

let canvas: HTMLCanvasElement | null = null;
let pieces: Piece[] = [];
let frame = 0;
let last = 0;

export function prefersStill() {
  return typeof window === "undefined" || window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function surface() {
  if (!canvas) {
    canvas = document.createElement("canvas");
    canvas.setAttribute("aria-hidden", "true");
    canvas.className = "particle-canvas";
    if ("popover" in canvas) canvas.popover = "manual";
    document.body.append(canvas);
  }
  const ratio = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = Math.round(innerWidth * ratio);
  canvas.height = Math.round(innerHeight * ratio);
  // A popover sits in the browser's top layer, so it also covers modal dialogs.
  try {
    if (canvas.popover) {
      if (canvas.matches(":popover-open")) canvas.hidePopover();
      canvas.showPopover();
    }
  } catch { /* Older browsers draw it above the page only. */ }
  return ratio;
}

function clear() {
  cancelAnimationFrame(frame);
  frame = 0;
  pieces = [];
  canvas?.remove();
  canvas = null;
}

function star(context: CanvasRenderingContext2D, radius: number) {
  context.beginPath();
  for (let i = 0; i < 10; i++) {
    const r = i % 2 ? radius * 0.48 : radius;
    const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
    context.lineTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  context.closePath();
  context.fill();
}

function start() {
  const ratio = surface();
  const context = canvas?.getContext("2d");
  if (!canvas || !context) return clear();
  cancelAnimationFrame(frame);
  last = performance.now();
  const draw = (now: number) => {
    // A slow phone skips ahead instead of playing in slow motion.
    const step = Math.min(0.05, (now - last) / 1000);
    last = now;
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    context.clearRect(0, 0, innerWidth, innerHeight);
    pieces = pieces.filter((p) => p.age < p.life && p.y < innerHeight + 40);
    for (const p of pieces) {
      p.age += step;
      const drag = Math.exp(-2.1 * step);
      p.vx *= drag;
      p.vy = p.vy * drag + 1150 * step;
      p.x += p.vx * step;
      p.y += p.vy * step;
      p.angle += p.spin * step;
      p.flip += p.flipSpeed * step;
      context.save();
      context.globalAlpha = Math.min(1, (p.life - p.age) * 3);
      context.translate(p.x, p.y);
      context.rotate(p.angle);
      context.fillStyle = p.color;
      if (p.shape === 2) star(context, p.size * 0.95);
      else {
        context.scale(1, 0.15 + Math.abs(Math.cos(p.flip)) * 0.85);
        if (p.shape === 1) { context.beginPath(); context.arc(0, 0, p.size * 0.55, 0, Math.PI * 2); context.fill(); }
        else context.fillRect(-p.size / 2, -p.long / 2, p.size, p.long);
      }
      context.restore();
    }
    if (pieces.length) frame = requestAnimationFrame(draw);
    else clear();
  };
  frame = requestAnimationFrame(draw);
}

/** Throws pieces out from a point. `angle` and `spread` are in turns of the circle in radians; 0 points right, -PI/2 points up. */
export function burst({ x, y, count = 28, power = 620, angle = -Math.PI / 2, spread = Math.PI * 1.7, stars = 0.25 }: { x: number; y: number; count?: number; power?: number; angle?: number; spread?: number; stars?: number }) {
  if (prefersStill() || document.hidden) return;
  for (let i = 0; i < count; i++) {
    const direction = angle + (Math.random() - 0.5) * spread;
    const speed = power * (0.45 + Math.random() * 0.75);
    const isStar = Math.random() < stars;
    const size = isStar ? 9 + Math.random() * 8 : 8 + Math.random() * 7;
    pieces.push({
      x, y,
      vx: Math.cos(direction) * speed,
      vy: Math.sin(direction) * speed - power * 0.25,
      size, long: size * (0.6 + Math.random()),
      color: isStar ? "#ffc91f" : COLORS[Math.floor(Math.random() * COLORS.length)],
      shape: isStar ? 2 : Math.random() < 0.28 ? 1 : 0,
      angle: Math.random() * Math.PI, spin: (Math.random() - 0.5) * 9,
      flip: Math.random() * Math.PI, flipSpeed: 5 + Math.random() * 9,
      age: 0, life: 1.3 + Math.random() * 1.3,
    });
  }
  start();
}

/** Two cannons from the bottom corners, for the big moments. */
export function cannons(count = 80) {
  if (prefersStill() || document.hidden) return;
  const power = Math.min(1750, 700 + innerHeight * 1.05);
  const lean = Math.min(0.5, innerWidth / innerHeight / 3.4);
  burst({ x: 0, y: innerHeight, count: Math.ceil(count / 2), power, angle: -Math.PI / 2 + lean, spread: 0.7 });
  burst({ x: innerWidth, y: innerHeight, count: Math.ceil(count / 2), power, angle: -Math.PI / 2 - lean, spread: 0.7 });
}

/** A tiny tap you can feel, on phones that allow it. */
export function tap(pattern: number | number[] = 12) {
  if (isNativeApp()) {
    // iPhones have no vibrate() on web pages, but the app can play a real tap. A pattern means a streak.
    const [method, options] = Array.isArray(pattern) ? ["notification", { type: "SUCCESS" }] : ["impact", { style: "LIGHT" }];
    callNative("Haptics", method as string, options as object).catch(() => {});
    return;
  }
  try { navigator.vibrate?.(pattern); } catch { /* Not allowed here. */ }
}
