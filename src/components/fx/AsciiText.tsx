import { useEffect, useRef } from "react";
import { pointer, useFrame, useStill } from "@/lib/motion";

const RAMP = ".:-=+*oxa#%@";
/** dark to light, all greys and ivory */
const TONES = [[42, 47, 64], [107, 116, 136], [171, 178, 192], [247, 243, 234]];
const FONT = "'Mona Sans', 'Arial Black', sans-serif";
const [GW, GH, DEEP, BEVEL] = [190, 96, 9, 6];

/** Turns a word into a cloud of surface points (x, y, z and normal) with a rounded edge. */
function solidWord(word: string): Float32Array {
  const c = document.createElement("canvas");
  c.width = GW;
  c.height = GH;
  const g = c.getContext("2d", { willReadFrequently: true })!;
  g.font = `900 100px ${FONT}`;
  const size = (100 * 176) / g.measureText(word).width;
  g.font = `900 ${size}px ${FONT}`;
  g.textAlign = "center";
  g.fillStyle = "#fff";
  g.setTransform(1, 0, 0, 84 / (size * 0.7), GW / 2, GH - 6);
  g.fillText(word, 0, 0);
  const px = g.getImageData(0, 0, GW, GH).data;

  // distance to the nearest edge, in two passes
  const D = new Float32Array(GW * GH);
  for (let i = 0; i < D.length; i++) D[i] = px[i * 4 + 3] > 127 ? 99 : 0;
  const near = (i: number, a: number, b: number, c1: number, c2: number) => {
    if (D[i]) D[i] = Math.min(D[i], D[a] + 1, D[b] + 1, D[c1] + 1.414, D[c2] + 1.414);
  };
  for (let y = 1; y < GH - 1; y++) for (let x = 1; x < GW - 1; x++) {
    const i = y * GW + x;
    near(i, i - 1, i - GW, i - GW - 1, i - GW + 1);
  }
  for (let y = GH - 2; y > 0; y--) for (let x = GW - 2; x > 0; x--) {
    const i = y * GW + x;
    near(i, i + 1, i + GW, i + GW + 1, i + GW - 1);
  }
  const Z = D.map((d) => (d ? BEVEL * Math.sqrt(1 - (1 - Math.min(1, d / BEVEL)) ** 2) : 0));

  const out: number[] = [];
  for (let y = 1; y < GH - 1; y++) for (let x = 1; x < GW - 1; x++) {
    const i = y * GW + x;
    if (!D[i]) continue;
    const [a, b] = [Z[i - 1] - Z[i + 1], Z[i - GW] - Z[i + GW]];
    const l = Math.hypot(a, b, 2);
    out.push(x - GW / 2, y - GH / 2, DEEP + Z[i], a / l, b / l, 2 / l);
    if (D[i] <= 1.01) {
      const e = Math.hypot(a, b) || 1;
      for (let z = -DEEP; z < DEEP; z++) out.push(x - GW / 2, y - GH / 2, z, a / e, b / e, 0);
    }
  }
  return new Float32Array(out);
}

interface Screen {
  g: CanvasRenderingContext2D;
  w: number;
  h: number;
  cw: number;
  ch: number;
  cols: number;
  rows: number;
  atlas: HTMLCanvasElement;
  light: Float32Array;
  depth: Float32Array;
}

function makeScreen(canvas: HTMLCanvasElement): Screen {
  const [w, h] = [canvas.offsetWidth, canvas.offsetHeight];
  const dpr = Math.min(2, devicePixelRatio || 1);
  const cell = w < 480 ? 4.8 : 7.2;
  canvas.width = Math.round(w * dpr);
  canvas.height = Math.round(h * dpr);
  const [cw, ch] = [cell * dpr, (cell / 0.6) * dpr];
  const [cols, rows] = [Math.floor(w / cell), Math.floor((h * 0.6) / cell)];

  // every character once, already tinted; the last slot is the faint background dot
  const atlas = document.createElement("canvas");
  atlas.width = Math.ceil(cw) * (RAMP.length + 1);
  atlas.height = Math.ceil(ch);
  const q = atlas.getContext("2d")!;
  q.font = `500 ${ch * 0.98}px 'JetBrains Mono', monospace`;
  q.textBaseline = "middle";
  q.textAlign = "center";
  for (let i = 0; i <= RAMP.length; i++) {
    const k = i === RAMP.length ? 0 : (i / (RAMP.length - 1)) ** 1.15 * 3;
    const lo = Math.min(2, Math.floor(k));
    q.fillStyle = `rgb(${TONES[lo].map((v, j) => Math.round(v + (TONES[lo + 1][j] - v) * (k - lo))).join()})`;
    q.fillText(RAMP[i] ?? ".", (i + 0.5) * Math.ceil(cw), atlas.height / 2);
  }
  return {
    g: canvas.getContext("2d")!, w: canvas.width, h: canvas.height, cw, ch, cols, rows, atlas,
    light: new Float32Array(cols * rows), depth: new Float32Array(cols * rows),
  };
}

function render(s: Screen, points: Float32Array, ax: number, ay: number) {
  const { light, depth, cols, rows } = s;
  light.fill(-1);
  depth.fill(-1e9);
  const [a, b] = [ax * 0.62, ay * -0.2];
  const [ca, sa, cb, sb] = [Math.cos(a), Math.sin(a), Math.cos(b), Math.sin(b)];
  const [Lx, Ly, Lz] = [ax * 105, -44 + ay * 40, 62];
  const f = Math.min(s.w / 200, s.h / 104);
  const F = 420;

  const step = cols < 90 ? 12 : 6; // half the points still fill the coarser grid on a phone
  for (let i = 0; i < points.length; i += step) {
    const x = points[i] * ca + points[i + 2] * sa;
    const z0 = -points[i] * sa + points[i + 2] * ca;
    const y = points[i + 1] * cb - z0 * sb;
    const z = points[i + 1] * sb + z0 * cb;
    const k = (F / (F - z)) * f;
    const X = Math.floor((s.w / 2 + x * k) / s.cw);
    const Y = Math.floor((s.h / 2 + y * k) / s.ch);
    if (X < 0 || Y < 0 || X >= cols || Y >= rows) continue;
    const j = Y * cols + X;
    if (z <= depth[j]) continue;
    depth[j] = z;
    const nx = points[i + 3] * ca + points[i + 5] * sa;
    const n0 = -points[i + 3] * sa + points[i + 5] * ca;
    const ny = points[i + 4] * cb - n0 * sb;
    const nz = points[i + 4] * sb + n0 * cb;
    const lx = Lx - x, ly = Ly - y, lz = Lz - z;
    const ll = Math.sqrt(lx * lx + ly * ly + lz * lz);
    const lit = Math.max(0, (nx * lx + ny * ly + nz * lz) / ll) / (1 + (ll * ll) / 13000);
    light[j] = 0.09 + 0.23 * Math.max(0, nz) + lit * 1.02;
  }

  const [W, H] = [Math.ceil(s.cw), Math.ceil(s.ch)];
  s.g.clearRect(0, 0, s.w, s.h);
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
    const v = light[y * cols + x];
    if (v < 0 && (x % 3 || y % 2)) continue;
    const slot = v < 0 ? RAMP.length : Math.min(RAMP.length - 1, Math.floor(v * RAMP.length));
    s.g.drawImage(s.atlas, slot * W, 0, W, H, Math.round(x * s.cw), Math.round(y * s.ch), W, H);
  }
}

/** Effect 02. A word as a solid 3D shape in text characters. The light follows the pointer. */
export default function AsciiText({ word, label, className }: { word: string; label: string; className?: string }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const state = useRef<{ screen: Screen; points: Float32Array; ax: number; ay: number; last: number } | null>(null);
  const still = useStill();

  useEffect(() => {
    let alive = true;
    let fonts = false;
    const build = () => {
      if (!alive || !fonts || !canvas.current?.offsetWidth) return;
      const s = state.current;
      state.current = {
        screen: makeScreen(canvas.current),
        points: s?.points ?? solidWord(word),
        ax: s?.ax ?? -0.5,
        ay: s?.ay ?? -0.4,
        last: 0,
      };
      render(state.current.screen, state.current.points, state.current.ax, state.current.ay);
    };
    Promise.all([document.fonts.load(`900 100px ${FONT}`), document.fonts.load("500 12px 'JetBrains Mono'")]).finally(() => {
      fonts = true;
      build();
    });
    const ro = new ResizeObserver(build);
    ro.observe(canvas.current!);
    return () => {
      alive = false;
      ro.disconnect();
      state.current = null;
    };
  }, [word, still]);

  useFrame(canvas, (t) => {
    const s = state.current;
    if (!s || t - s.last < 0.031) return; // about 30 frames a second is plenty for text
    s.last = t;
    const r = canvas.current!.getBoundingClientRect();
    const [u, v] = [((pointer.x - r.left) / r.width) * 2 - 1, ((pointer.y - r.top) / r.height) * 2 - 1];
    const over = Math.abs(u) < 1 && Math.abs(v) < 1;
    s.ax += ((over ? u : Math.sin(t * 0.55) * 0.9) - s.ax) * 0.09;
    s.ay += ((over ? v : Math.sin(t * 0.4 + 1) * 0.5 - 0.3) - s.ay) * 0.09;
    render(s.screen, s.points, s.ax, s.ay);
  });

  return <canvas ref={canvas} role="img" aria-label={label} className={className} />;
}
