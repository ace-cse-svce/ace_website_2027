import { useEffect, useRef, type MutableRefObject } from "react";
import { clamp01, pointer, useFrame, useStill } from "@/lib/motion";
import type { Mark, Pt } from "./marks";
import "./home.css";

const BEVEL = 7.2;
const mix = (a: number[], b: number[], t: number) => a.map((x, i) => Math.round(x + (b[i] - x) * t)).join(",");

/** A mark in two pieces, engraved line by line and lit from wherever the pointer is. `hit` set to 1 kicks the pieces apart. */
export default function EngravedMark({ mark, hit }: { mark: Mark; hit: MutableRefObject<number> }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const s = useRef({ start: 0, x: 0, y: 0, mark });
  const still = useStill();

  const draw = (t: number, finished = false) => {
    const c = canvas.current!;
    const g = c.getContext("2d")!;
    const m = s.current;
    const [W, H] = [c.offsetWidth, c.offsetHeight];
    const r = c.getBoundingClientRect();
    if (m.mark !== mark) Object.assign(m, { mark, start: 0 }); // a new mark is cut from the first line again
    if (!m.start && r.top < innerHeight * 0.65) m.start = t;
    const e = finished ? 9 : m.start ? t - m.start : 0;

    const near = !finished && pointer.y > r.top - 80 && pointer.y < r.bottom + 200;
    const tx = near ? Math.max(-1, Math.min(1, ((pointer.x - r.left - W / 2) / W) * 1.5)) : Math.sin(t * 0.5) * 0.55;
    const ty = near ? Math.max(-1, Math.min(1, ((pointer.y - r.top - H / 2) / H) * 1.4)) : Math.cos(t * 0.37) * 0.4;
    m.x += (tx - m.x) * (finished ? 1 : 0.05);
    m.y += (ty - m.y) * (finished ? 1 : 0.05);
    hit.current *= 0.94;

    const k = Math.min((H * 0.94) / 110, (W * 0.94) / 104);
    const [ox, oy] = [W / 2 - 52 * k, H / 2 - 55 * k];
    const light = Math.atan2(-0.75 + m.y * 0.9, -0.55 + m.x * 1.5);
    const [lx, ly, sx, sy] = [Math.cos(light), Math.sin(light), -m.x * 2.1, -m.y * 1.7];
    const gap = Math.max(2.6, k * 0.62);
    const dpr = c.width / W;
    const [dark, mid, bright] = mark.metal;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, W, H);

    mark.pieces.forEach((p, half) => {
      const n = p.length;
      const kick = (half ? 1 : -1) * hit.current;
      const edges = p.map((a, i) => {
        const b = p[(i + 1) % n];
        const [dx, dy] = [b[0] - a[0], b[1] - a[1]];
        const length = Math.hypot(dx, dy);
        return { nx: dy / length, ny: -dx / length, a, b, length };
      });
      const inset = p.map((_, i): Pt => {
        const [a, b] = [edges[(i + n - 1) % n], edges[i]];
        const c1 = a.nx * a.a[0] + a.ny * a.a[1] - BEVEL;
        const c2 = b.nx * b.a[0] + b.ny * b.a[1] - BEVEL;
        const D = a.nx * b.ny - a.ny * b.nx;
        return [(c1 * b.ny - a.ny * c2) / D, (a.nx * c2 - c1 * b.nx) / D];
      });
      const outer = p.map(([x, y]): Pt => [ox + (x + kick * 5) * k, oy + (y + kick * 3) * k]);
      const inner = inset.map(([x, y]): Pt => [ox + (x + sx + kick * 5) * k, oy + (y + sy + kick * 3) * k]);
      const trace = (pts: Pt[]) => {
        g.beginPath();
        pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
        g.closePath();
      };

      trace(outer);
      g.fillStyle = "#030304";
      g.fill();

      // flat face: an engraved mesh with a slow band of light
      const face = clamp01((e - 0.7) / 1.3);
      const xs = inner.map((q) => q[0]);
      const ys = inner.map((q) => q[1]);
      const [x1, x2, y1, y2] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
      g.save();
      trace(inner);
      g.fillStyle = mark.face;
      g.fill();
      g.clip();
      const band = (((t * 0.16 + half * 0.12) % 1.6) - 0.3) * (W + H);
      const glow = g.createLinearGradient(band - 220, 0, band + 220, 260);
      glow.addColorStop(0, mark.band[0]);
      glow.addColorStop(0.5, mark.band[1]);
      glow.addColorStop(1, mark.band[0]);
      g.strokeStyle = glow;
      g.lineWidth = 1;
      g.globalAlpha = 0.85 * face;
      g.setLineDash([gap * 0.8, gap * 0.5]);
      g.beginPath();
      for (let x = x1; x < x2; x += gap) { g.moveTo(x, y1); g.lineTo(x, y1 + (y2 - y1) * face); }
      g.stroke();
      g.globalAlpha = 0.5 * face;
      g.beginPath();
      for (let y = y1; y < y2; y += gap * 1.5) { g.moveTo(x1, y); g.lineTo(x2, y); }
      g.stroke();
      g.restore();

      // bevels: hundreds of fine lines, each side lit by its own angle
      edges.forEach((edge, i) => {
        const w = 1 - (1 - clamp01((e - i * 0.05 - half * 0.1) / 0.9)) ** 3;
        if (!w) return;
        const [a, b, c1, c2] = [outer[i], outer[(i + 1) % n], inner[i], inner[(i + 1) % n]];
        const v = Math.max(0, edge.nx * lx + edge.ny * ly);
        const colour = v < 0.55 ? mix(dark, mid, v / 0.55) : mix(mid, bright, (v - 0.55) / 0.45);
        const lines = Math.max(3, Math.round((edge.length * k) / gap));
        g.beginPath();
        for (let j = 0; j <= lines; j++) {
          const h = j / lines;
          const [ax, ay] = [a[0] + (b[0] - a[0]) * h, a[1] + (b[1] - a[1]) * h];
          const [cx, cy] = [c1[0] + (c2[0] - c1[0]) * h, c1[1] + (c2[1] - c1[1]) * h];
          g.moveTo(ax, ay);
          g.lineTo(ax + (cx - ax) * w, ay + (cy - ay) * w);
        }
        g.lineWidth = Math.max(1.1, gap * 0.46);
        g.strokeStyle = `rgb(${colour})`;
        g.stroke();
        g.beginPath();
        g.moveTo(c1[0], c1[1]);
        g.lineTo(c1[0] + (c2[0] - c1[0]) * w, c1[1] + (c2[1] - c1[1]) * w);
        g.lineWidth = 1.6;
        g.strokeStyle = `rgba(${mix(mid, bright, 0.4 + 0.6 * v)},${(0.55 + 0.45 * v).toFixed(2)})`;
        g.stroke();
      });
    });

    // fades towards the word in front of it
    const fade = g.createLinearGradient(0, H * 0.5, 0, H);
    fade.addColorStop(0, "#000");
    fade.addColorStop(1, "rgba(0,0,0,.28)");
    g.globalCompositeOperation = "destination-in";
    g.fillStyle = fade;
    g.fillRect(0, 0, W, H);
    g.globalCompositeOperation = "source-over";
  };

  useEffect(() => {
    const c = canvas.current!;
    const ro = new ResizeObserver(() => {
      if (!c.offsetWidth) return;
      const dpr = Math.min(2, devicePixelRatio || 1);
      c.width = Math.round(c.offsetWidth * dpr);
      c.height = Math.round(c.offsetHeight * dpr);
      draw(still ? 9 : performance.now() / 1000, still);
    });
    ro.observe(c);
    return () => ro.disconnect();
  }, [still, still && mark]); // eslint-disable-line react-hooks/exhaustive-deps

  useFrame(canvas, draw);

  return <canvas ref={canvas} aria-hidden className="hk-mark" />;
}
