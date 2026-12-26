import { useEffect, useRef } from "react";
import KineticLine from "@/components/fx/KineticLine";
import { clamp01, pointer, useFrame, useStill } from "@/lib/motion";

type Ctx = CanvasRenderingContext2D;
/** The sky is computed on this small canvas and scaled up; the horizon, bloom and stars are drawn at full size. */
interface Sky { g: Ctx; low: HTMLCanvasElement; lowG: Ctx; image: ImageData; grain: CanvasPattern; W: number; H: number; dpr: number }

const STARS = Array.from({ length: 170 }, () => [Math.random(), Math.random() ** 1.5 * 0.72, Math.random(), Math.random()]);

/** Lookup tables: the sky needs hundreds of thousands of exp() and sin() a frame, and none of them need to be exact. */
const table = (n: number, f: (i: number) => number) => Float32Array.from({ length: n }, (_, i) => f(i));
const FALL = [4.2, 5, 4.6, 8, 22, 90].map((k) => table(2048, (i) => Math.exp((-i / 1024) * k))); // height 0 to 2
const TONE = table(2048, (i) => 255 * (1 - Math.exp(-1.35 * (i / 512)))); // brightness 0 to 4
const SINE = table(4096, (i) => Math.sin((i / 4096) * Math.PI * 2));
const wave = (v: number) => SINE[(v * 651.8986) & 4095];
const noise = (x: number, y: number) => 0.5 + 0.25 * wave(x * 2.1 + wave(y * 1.7 + x)) + 0.25 * wave(y * 2.3 + wave(x * 1.3 - y));

function grainTile() {
  const c = document.createElement("canvas");
  c.width = c.height = 160;
  const g = c.getContext("2d")!;
  const image = g.createImageData(160, 160);
  for (let i = 0; i < image.data.length; i += 4) image.data.fill(Math.random() * 255, i, i + 3)[i + 3] = 255;
  g.putImageData(image, 0, 0);
  return c;
}

/** Effect 08, second use. The sun comes up behind the line as you scroll to it, and leans towards the pointer. */
export default function Sunrise({ lines }: { lines: [string, string] }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const text = useRef<HTMLDivElement>(null);
  const sky = useRef<Sky | null>(null);
  const s = useRef({ p: 0, x: 0 });
  const still = useStill();

  const draw = (t: number, finished = false) => {
    const view = sky.current;
    if (!view) return;
    const { g, low, W, H, dpr } = view;
    const r = canvas.current!.getBoundingClientRect();
    const m = s.current;
    m.p = finished ? 1 : m.p + (clamp01((innerHeight - r.top) / (innerHeight * 0.55 + r.height * 0.5)) - m.p) * 0.07;
    const p = m.p * m.p * (3 - 2 * m.p);
    const over = !finished && pointer.y > r.top && pointer.y < r.bottom;
    m.x += ((over ? ((pointer.x - r.left) / r.width) * 2 - 1 : 0) - m.x) * 0.04;

    const { exp, sin } = Math;
    const aspect = W / H;
    const R = 1.9 * Math.max(0.8, aspect);
    const top = -0.03 + 0.25 * p;
    const spread = aspect * 0.36;
    const x0 = m.x * aspect * 0.16;
    const G = 0.22 + 0.78 * p;
    const [w, k, D] = [low.width, low.height, view.image.data];
    const [f42, f5, f46, f8, f22, f90] = FALL;
    const tone = (v: number) => TONE[Math.min(2047, v * 512) | 0];
    const columns = Array.from({ length: w }, (_, a) => {
      const x = ((a + 0.5) / w - 0.5) * aspect;
      const q = (x - x0) / spread;
      return { x, near: exp(-q * q * 1.6), core: exp(-q * q * 9) };
    });
    for (let j = 0, i = 0; j < k; j++) {
      const y = 1 - (j + 0.5) / k;
      for (let a = 0; a < w; a++, i += 4) {
        const { x, near, core } = columns[a];
        const dy = y - top + R;
        const o = Math.max(0, Math.sqrt(x * x + dy * dy) - R); // height above the horizon
        const h = Math.min(2047, o * 1024) | 0;
        const wisp = (0.8 + 0.4 * noise(x * 3 + t * 0.09, o * 9 - t * 0.07)) * G;
        const blue = f42[h] * (0.35 + 0.65 * near) * 0.9 * wisp * (1 - 0.85 * near * f5[h]);
        const rose = f46[h] * near * 0.26 * wisp;
        const ember = f8[h] * near * 1.3 * wisp;
        const amber = f22[h] * near * G;
        const pearl = f90[h] * (0.25 * near + 0.95 * core) * G + f22[h] * core * 0.4 * p;
        D[i] = tone(0.12 * blue + 0.86 * rose + 0.86 * ember + amber + pearl);
        D[i + 1] = tone(0.29 * blue + 0.2 * rose + 0.47 * ember + 0.74 * amber + 0.95 * pearl);
        D[i + 2] = tone(0.86 * blue + 0.42 * rose + 0.2 * ember + 0.42 * amber + 0.88 * pearl);
        D[i + 3] = 255;
      }
    }
    view.lowG.putImageData(view.image, 0, 0);
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.imageSmoothingQuality = "high";
    g.drawImage(low, 0, 0, W, H);

    g.globalCompositeOperation = "lighter";
    for (const [sx, sy, a, b] of STARS) {
      const alpha = (0.35 + 0.65 * Math.abs(sin(t * (0.4 + a) + b * 9))) * (1 - sy * 1.1) * 0.85;
      if (alpha <= 0) continue;
      g.globalAlpha = alpha;
      g.fillStyle = a > 0.75 ? "#F0D6A0" : "#CFE0FF";
      const size = 0.8 + b * 1.1;
      g.fillRect(((sx + t * 0.0012 * a) % 1) * W, sy * H, size, size);
    }
    g.globalAlpha = 1;

    const [cx, cy, rad, lx] = [W / 2, H * (1 - top + R), R * H, W / 2 + x0 * H];
    const sunY = cy - Math.sqrt(Math.max(0, rad * rad - (lx - cx) ** 2));
    const glow = (rx: number, ry: number, rgb: string, a: number) => {
      const q = g.createRadialGradient(0, 0, 0, 0, 0, rx);
      q.addColorStop(0, `rgba(${rgb},${a.toFixed(3)})`);
      q.addColorStop(0.35, `rgba(${rgb},${(a * 0.32).toFixed(3)})`);
      q.addColorStop(1, `rgba(${rgb},0)`);
      g.save();
      g.translate(lx, sunY);
      g.scale(1, ry / rx);
      g.fillStyle = q;
      g.fillRect(-rx, -rx, rx * 2, rx * 2);
      g.restore();
    };
    const breath = 0.94 + 0.06 * sin(t * 0.9);
    glow(W * 0.3, H * 0.34, "255,190,110", 0.3 * p * breath);
    glow(W * 0.1, H * 0.13, "255,240,214", 0.75 * p * breath);

    // the dark planet, with light wrapping over its edge
    g.save();
    g.globalCompositeOperation = "source-over";
    g.beginPath();
    g.arc(cx, cy, rad, 0, 6.2832);
    g.fillStyle = "#010205";
    g.fill();
    g.clip();
    g.globalCompositeOperation = "lighter";
    for (const [width, alpha, reach] of [[70, 0.05, 0.4], [34, 0.09, 0.42], [14, 0.2, 0.46], [4, 0.75, 0.5]]) {
      const a = alpha * G;
      const q = g.createLinearGradient(lx - W * reach, 0, lx + W * reach, 0);
      q.addColorStop(0, "rgba(60,100,230,0)");
      q.addColorStop(0.28, `rgba(120,110,190,${a * 0.3})`);
      q.addColorStop(0.5, `rgba(255,226,180,${a})`);
      q.addColorStop(0.72, `rgba(120,110,190,${a * 0.3})`);
      q.addColorStop(1, "rgba(60,100,230,0)");
      g.strokeStyle = q;
      g.lineWidth = width;
      g.beginPath();
      g.arc(cx, cy, rad, -2.6, -0.5);
      g.stroke();
    }
    g.restore();
    g.globalCompositeOperation = "lighter";
    glow(W * 0.46, 7, "255,214,160", 0.55 * p * breath);
    glow(W * 0.26, 2.4, "255,250,240", 0.9 * p * breath);

    g.globalCompositeOperation = "source-over";
    const floor = g.createLinearGradient(0, H * 0.9, 0, H);
    floor.addColorStop(0, "rgba(0,0,0,0)");
    floor.addColorStop(1, "#000");
    g.fillStyle = floor;
    g.fillRect(0, H * 0.9, W, H * 0.1 + 2);

    // film grain hides the banding a dark gradient would show
    g.globalCompositeOperation = "overlay";
    g.globalAlpha = 0.07;
    g.setTransform(1, 0, 0, 1, -Math.floor(Math.random() * 160), -Math.floor(Math.random() * 160));
    g.fillStyle = view.grain;
    g.fillRect(0, 0, W * dpr + 160, H * dpr + 160);
    g.globalAlpha = 1;
    g.globalCompositeOperation = "source-over";

    text.current!.style.transform = finished ? "" : `scale(${(1.07 - 0.07 * p).toFixed(4)})`;
    text.current!.style.opacity = (0.35 + 0.65 * m.p).toFixed(3);
  };

  useEffect(() => {
    const c = canvas.current!;
    const ro = new ResizeObserver(() => {
      const [W, H] = [c.offsetWidth, c.offsetHeight];
      if (!W || !H) return;
      const dpr = Math.min(1.5, devicePixelRatio || 1, Math.sqrt(2e6 / (W * H)));
      c.width = Math.round(W * dpr);
      c.height = Math.round(H * dpr);
      const low = document.createElement("canvas");
      low.width = W < 700 ? 110 : 230;
      low.height = Math.round((low.width * H) / W);
      const g = c.getContext("2d", { alpha: false })!;
      const lowG = low.getContext("2d", { willReadFrequently: true })!;
      const grain = sky.current?.grain ?? g.createPattern(grainTile(), "repeat")!;
      sky.current = { g, low, lowG, image: lowG.createImageData(low.width, low.height), grain, W, H, dpr };
      draw(still ? 1 : performance.now() / 1000, still);
    });
    ro.observe(c);
    return () => ro.disconnect();
  }, [still]);

  useFrame(canvas, draw);

  return (
    <section className="relative h-[clamp(560px,62vw,860px)] overflow-clip">
      <canvas ref={canvas} aria-hidden className="absolute inset-0 h-full w-full" />
      <div ref={text} className="relative origin-[50%_60%] pt-[clamp(110px,12vw,170px)] text-center">
        <KineticLine lines={lines} />
      </div>
    </section>
  );
}
