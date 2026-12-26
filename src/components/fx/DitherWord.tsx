import { useEffect, useRef, type MutableRefObject } from "react";
import { useFrame, useStill } from "@/lib/motion";

const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const [IVORY, GOLD] = [0xfff2faff, 0xff8ac5e8]; // little-endian ABGR
const FONT = "'Mona Sans', 'Arial Black', sans-serif";

interface Grain { hx: number; hy: number; x: number; y: number; vx: number; vy: number; c: number }

/**
 * Effect 03. A word made of dithered pixels. It bursts where you click and pulls itself back together, and
 * its pixels fly over to the next word when `word` changes.
 * `burst` is filled with a function so a normal button can trigger the same thing from the keyboard.
 */
export default function DitherWord({ word, burst, onBurst, className }: { word: string; burst: MutableRefObject<() => void>; onBurst?: () => void; className?: string }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const grains = useRef<Grain[]>([]);
  const moving = useRef(false);
  const opened = useRef(false);
  const drawn = useRef(word);
  const still = useStill();

  const paint = () => {
    const c = canvas.current!;
    const g = c.getContext("2d")!;
    const image = g.createImageData(c.width, c.height);
    const px = new Uint32Array(image.data.buffer);
    for (const p of grains.current) {
      const [x, y] = [Math.round(p.x), Math.round(p.y)];
      if (x >= 0 && y >= 0 && x < c.width && y < c.height) px[y * c.width + x] = p.c;
    }
    g.putImageData(image, 0, 0);
  };

  const boom = (x: number, y: number) => {
    if (still) return;
    onBurst?.();
    const push = canvas.current!.width / 14;
    for (const p of grains.current) {
      const [dx, dy] = [p.x - x, p.y - y];
      const d = Math.hypot(dx, dy) + 6;
      const f = push * (0.35 + Math.random()) * Math.min(1, 50 / d + 0.12);
      p.vx += (dx / d) * f + (Math.random() - 0.5) * 2;
      p.vy += (dy / d) * f + (Math.random() - 0.5) * 2;
    }
    moving.current = true;
  };
  burst.current = () => {
    const c = canvas.current;
    if (c) boom(c.width * (0.3 + Math.random() * 0.4), c.height / 2);
  };

  useEffect(() => {
    let alive = true;
    let width = 0;
    let fonts = false;
    const build = () => {
      const c = canvas.current;
      if (!alive || !fonts || !c || Math.min(c.offsetWidth, c.offsetHeight) < 8) return;
      width = c.offsetWidth;
      const cell = width < 700 ? 2 : 4;
      const W = (c.width = Math.floor(width / cell));
      const H = (c.height = Math.floor(c.offsetHeight / cell));
      const o = document.createElement("canvas");
      o.width = W;
      o.height = H;
      const g = o.getContext("2d", { willReadFrequently: true })!;
      g.font = `900 60px ${FONT}`;
      const size = Math.min((60 * W * 0.92) / g.measureText(word).width, H * 0.95);
      g.font = `900 ${size}px ${FONT}`;
      g.textAlign = "center";
      g.textBaseline = "middle";
      g.fillText(word, W / 2, H / 2);
      const d = g.getImageData(0, 0, W, H).data;
      const [top, span] = [H / 2 - size * 0.37, size * 0.74];
      const before = drawn.current !== word && !still ? grains.current : [];
      drawn.current = word;
      grains.current = [];
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
        if (d[(y * W + x) * 4 + 3] <= 120) continue;
        const threshold = (BAYER[(y % 4) * 4 + (x % 4)] + 0.5) / 16;
        grains.current.push({ hx: x, hy: y, x, y, vx: 0, vy: 0, c: threshold < 1.16 - ((y - top) / span) * 0.95 ? IVORY : GOLD });
      }
      if (before.length) grains.current.forEach((p, i) => {
        const from = before[Math.floor((i / grains.current.length) * before.length)];
        const push = W / 40;
        Object.assign(p, { x: from.x, y: from.y, vx: (Math.random() - 0.5) * push, vy: (Math.random() - 0.7) * push });
      });
      moving.current = before.length > 0;
      paint();
    };
    document.fonts.load(`900 60px ${FONT}`).finally(() => {
      fonts = true;
      build();
    });
    const ro = new ResizeObserver(() => canvas.current?.offsetWidth !== width && build());
    ro.observe(canvas.current!);
    return () => {
      alive = false;
      ro.disconnect();
    };
  }, [word, still]);

  useFrame(canvas, () => {
    if (!opened.current && grains.current.length && canvas.current!.getBoundingClientRect().top < innerHeight * 0.55) {
      opened.current = true;
      burst.current();
    }
    if (!moving.current) return;
    let energy = 0;
    for (const p of grains.current) {
      p.vx = (p.vx + (p.hx - p.x) * 0.012) * 0.9;
      p.vy = (p.vy + (p.hy - p.y) * 0.012) * 0.9;
      p.x += p.vx;
      p.y += p.vy;
      energy = Math.max(energy, Math.abs(p.vx) + Math.abs(p.vy) + Math.abs(p.hx - p.x) + Math.abs(p.hy - p.y));
    }
    if (energy < 0.3) {
      moving.current = false;
      for (const p of grains.current) Object.assign(p, { x: p.hx, y: p.hy, vx: 0, vy: 0 });
    }
    paint();
  });

  return (
    <canvas
      ref={canvas}
      aria-hidden
      onPointerDown={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        boom(((e.clientX - r.left) / r.width) * e.currentTarget.width, ((e.clientY - r.top) / r.height) * e.currentTarget.height);
      }}
      style={{ imageRendering: "pixelated" }}
      className={className}
    />
  );
}
