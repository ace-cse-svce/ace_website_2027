import { useEffect, useRef } from "react";
import { GLYPHS } from "@/components/fx/glyphs";
import { clamp01, pointer, useFrame, useStill } from "@/lib/motion";
import "./home.css";

type P = [number, number];
interface Word { text: string; size: number; natural: number; x: number; width: number; baseline: number; right: boolean; slack: number; stretch: number; light: number; left: number; now: number }
interface Run { band: number; from: number; to: number; over: boolean }
interface Scene { g: CanvasRenderingContext2D; dpr: number; W: number; H: number; tall: number; offset: number; words: Word[]; small: boolean; cord: number; drawn: number; mx: number; my: number; pull: number }

const TRACKING = -0.025;
const EDGE = 60; // the canvas reaches this far above and below the list
/** Rope shading, wide and dark to narrow and light: width, colour, shift towards the light. */
const ROPE: [number, string, number][] = [[1.3, "#000", 0], [1, "#4A2E0C", 0], [0.88, "#8E6228", -0.02], [0.68, "#C3924B", -0.07], [0.42, "#E8C58A", -0.12], [0.16, "#FFF3D6", -0.17]];

/** Smooth curve through the points (centripetal Catmull-Rom), sampled about every 5px. */
function sample(K: P[]) {
  const out: P[] = [];
  const root = (a: P, b: P) => Math.max(1, Math.sqrt(Math.hypot(b[0] - a[0], b[1] - a[1])));
  for (let i = 0; i < K.length - 1; i++) {
    const [p0, p1, p2, p3] = [K[Math.max(0, i - 1)], K[i], K[i + 1], K[Math.min(K.length - 1, i + 2)]];
    const [d1, d2, d3] = [root(p0, p1), root(p1, p2), root(p2, p3)];
    const handles = [0, 1].map((k) => [
      i === 0 ? p1[k] : (d1 * d1 * p2[k] - d2 * d2 * p0[k] + (2 * d1 * d1 + 3 * d1 * d2 + d2 * d2) * p1[k]) / (3 * d1 * (d1 + d2)),
      i === K.length - 2 ? p2[k] : (d3 * d3 * p1[k] - d2 * d2 * p3[k] + (2 * d3 * d3 + 3 * d3 * d2 + d2 * d2) * p2[k]) / (3 * d3 * (d3 + d2)),
    ]);
    const n = Math.max(8, Math.round(Math.hypot(p2[0] - p1[0], p2[1] - p1[1]) / 5));
    for (let j = 0; j < n; j++) {
      const [u, v] = [j / n, 1 - j / n];
      const at = (k: number) => v * v * v * p1[k] + 3 * v * v * u * handles[k][0] + 3 * v * u * u * handles[k][1] + u * u * u * p2[k];
      out.push([at(0), at(1)]);
    }
  }
  return out;
}

export interface Step { word: string; text: string }

/** A gold cord that threads through each word as you scroll. The word you are reading stretches to make room for it. */
export default function CordPath({ steps }: { steps: Step[] }) {
  const box = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const scene = useRef<Scene | null>(null);
  const still = useStill();

  const draw = (t: number, finished = false) => {
    const S = scene.current;
    if (!S) return;
    const { g, W, H, words, dpr, cord } = S;
    const vh = innerHeight;
    const top = box.current!.getBoundingClientRect().top - EDGE;

    // the canvas is only a window onto the full height; it moves in steps as you scroll
    const offset = finished ? 0 : Math.max(0, Math.min(H - S.tall, Math.round((-top - 240) / 160) * 160));
    if (offset !== S.offset) {
      S.offset = offset;
      canvas.current!.style.transform = `translateY(${offset}px)`; // not `top`, which counts as a layout shift
    }
    const over = !finished && pointer.y > top && pointer.y < top + H;
    S.pull += ((over ? 1 : 0) - S.pull) * 0.05;
    if (over) {
      S.mx += (pointer.x - S.mx) * 0.08;
      S.my += (pointer.y - top - S.my) * 0.08;
    }
    g.setTransform(dpr, 0, 0, dpr, 0, -offset * dpr);
    g.clearRect(0, offset, W, S.tall);

    for (const l of words) {
      const m = finished ? 0.55 : Math.max(0, 1 - Math.abs(l.baseline + top - vh * 0.5) / (vh * 0.55));
      l.stretch += (m * m * (3 - 2 * m) - l.stretch) * (finished ? 1 : 0.07);
      l.now = l.natural + l.slack * l.stretch;
      l.left = l.right ? l.x + l.width - l.now : l.x;
    }

    // in from above, under, over and under each word, then on to the next
    const knots: P[] = S.small ? [[W * 0.94, -60], [W * 0.9, 14]] : [[W * 0.84, -60], [W * 0.66, 34]];
    words.forEach((l, i) => {
      const [X, Y] = [l.left + l.now / 2, l.baseline - l.size * 0.35];
      const dx = l.now * 0.29 * (l.right ? -1 : 1);
      const a = l.size * 0.35 + (S.small ? 24 : 46) + 5 * Math.sin(t * 0.5 + i * 2);
      const sway = (k: number) => Math.sin(t * 0.6 + i * 1.7 + k) * l.size * 0.035;
      knots.push(
        [X - dx * 1.5, Y - a * 0.92 + sway(0)], [X - dx + sway(1), Y],
        [X - dx * 0.78, Y + a * 0.86 + sway(2)], [X - dx * 0.3, Y + a * 0.86 + sway(2)], [X - dx * 0.05 + sway(3), Y],
        [X + dx * 0.24, Y - a * 0.9 + sway(4)], [X + dx * 0.76, Y - a * 0.9 + sway(4)], [X + dx + sway(5), Y],
      );
      const side = l.right ? 0.06 : 0.94;
      if (S.small) knots.push([X + dx * 1.3, Y + a * 0.72], [W * side - (l.right ? -14 : 14), Y + a], [W * side, Y + a * 2.2]);
      else knots.push([X + dx * 1.3, Y + a * 0.9]);
    });
    const exit = S.small ? 0.06 : 0.5;
    knots.push([W * exit, H - (S.small ? 30 : 40)], [W * exit, H + 60]);

    const pts = sample(knots).map(([x, y]): P => {
      const q = Math.exp(-((x - S.mx) ** 2 + (y - S.my) ** 2) / 16000) * S.pull * 0.13;
      return [x + (S.mx - x) * q, y + (S.my - y) * q];
    });
    const N = pts.length - 1;
    const readTo = vh * 0.74 - top;
    const reached = pts.findIndex((p) => p[1] > readTo);
    S.drawn = finished ? 1 : S.drawn + ((reached < 0 ? N : reached) / N - S.drawn) * 0.07;
    const end = Math.max(2, Math.floor(N * S.drawn));

    // split the cord where it crosses a word; the second crossing of each word passes in front of it
    const bandAt = (y: number) => words.findIndex((l) => y > l.baseline - l.size * 0.7 - cord * 0.75 && y < l.baseline + cord * 0.75);
    const runs: Run[] = [];
    const crossings: number[] = [];
    let run: Run | null = null;
    for (let i = 0; i <= end; i++) {
      const band = bandAt(pts[i][1]);
      if (!run || band !== run.band || (band < 0 && i - run.from > 90)) {
        if (run) run.to = i;
        if (band >= 0 && run?.band !== band) crossings[band] = (crossings[band] ?? 0) + 1;
        run = { band, from: i, to: i, over: band >= 0 && crossings[band] === 2 };
        runs.push(run);
      }
      run.to = i;
    }

    const lengths = [0];
    for (let i = 1; i <= N; i++) lengths.push(lengths[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));

    const line = (from: number, to: number, dx: number, dy: number) => {
      const first = Math.max(0, from - 1);
      g.beginPath();
      for (let i = first; i <= Math.min(end, to + 1); i++) {
        const [a, b] = [pts[Math.max(0, i - 1)], pts[Math.min(N, i + 1)]];
        const [tx, ty] = [b[0] - a[0], b[1] - a[1]];
        const l = Math.hypot(tx, ty) || 1;
        const o = (-ty * dx + tx * dy) / l;
        const [x, y] = [pts[i][0] - (ty / l) * o, pts[i][1] + (tx / l) * o];
        if (i === first) g.moveTo(x, y);
        else g.lineTo(x, y);
      }
    };
    const rope = ({ from, to, over: front }: Run) => {
      g.lineJoin = "round";
      if (front) {
        line(from + 4, to - 4, cord * 0.22, cord * 0.34);
        g.lineWidth = cord * 1.35;
        g.strokeStyle = "rgba(20,10,0,.34)";
        g.stroke();
      }
      for (const [w, colour, o] of ROPE) {
        if (w > 1) line(from + 3, to - 3, 0, 0);
        else line(from, to, o * cord, o * cord * 1.15);
        g.lineWidth = w * cord;
        g.strokeStyle = colour;
        g.stroke();
      }
      // the twist of the strands, creeping forward
      const pitch = Math.max(4, cord * 0.3);
      const hw = cord * 0.44;
      g.beginPath();
      for (let i = from + 1; i <= Math.min(end, to); i++) {
        const [dx, dy] = [pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]];
        const l = Math.hypot(dx, dy) || 1;
        const base = lengths[i - 1] - ((t * 14) % pitch);
        const [tx, ty] = [dx / l, dy / l];
        for (let m = Math.ceil(base / pitch); m <= Math.floor((base + l) / pitch); m++) {
          const f = (m * pitch - base) / l;
          const [x, y] = [pts[i - 1][0] + dx * f, pts[i - 1][1] + dy * f];
          g.moveTo(x - ty * hw - tx * hw * 0.7, y + tx * hw - ty * hw * 0.7);
          g.quadraticCurveTo(x, y, x + ty * hw + tx * hw * 0.7, y - tx * hw + ty * hw * 0.7);
        }
      }
      g.lineWidth = Math.max(0.8, cord * 0.06);
      g.strokeStyle = "rgba(74,44,10,.3)";
      g.stroke();
    };

    runs.forEach((r) => !r.over && rope(r));

    words.forEach((l, index) => {
      const letters = [...l.text];
      const share = letters.map((c, i) => ("TEL".includes(c) ? (0.5 + 0.5 * Math.sin(t * 0.55 + i * 1.9 + index)) ** 2 + 0.12 : 0));
      const total = share.reduce((a, b) => a + b, 0) || 1;
      l.light = finished ? 1 : l.light + ((crossings[index] ? 1 : 0.34) - l.light) * 0.06;
      let x = l.left;
      g.beginPath();
      letters.forEach((c, i) => {
        const [advance, cut, commands, q] = GLYPHS[c];
        const extra = (l.slack * l.stretch * share[i]) / total;
        let k = 0;
        const X = () => { const v = q[k++]; return x + v * l.size + (cut && v > cut ? extra : 0); };
        const Y = () => l.baseline - q[k++] * l.size;
        for (const o of commands) {
          if (o === "M") g.moveTo(X(), Y());
          else if (o === "L") g.lineTo(X(), Y());
          else if (o === "Q") g.quadraticCurveTo(X(), Y(), X(), Y());
          else if (o === "C") g.bezierCurveTo(X(), Y(), X(), Y(), X(), Y());
          else g.closePath();
        }
        x += (advance + TRACKING) * l.size + extra;
      });
      g.fillStyle = `rgb(${[247, 243, 234].map((v) => Math.round(v * l.light)).join(",")})`;
      g.fill();
    });

    runs.forEach((r) => r.over && rope(r));

    if (end < N - 2) {
      const [x, y] = pts[end];
      const [r, halo] = [cord * 0.62, S.small ? 90 : 190];
      const glow = g.createRadialGradient(x, y, 0, x, y, halo);
      glow.addColorStop(0, "rgba(255,214,140,.5)");
      glow.addColorStop(0.3, "rgba(232,170,90,.16)");
      glow.addColorStop(1, "rgba(232,170,90,0)");
      g.globalCompositeOperation = "lighter";
      g.fillStyle = glow;
      g.fillRect(x - halo, y - halo, halo * 2, halo * 2);
      g.globalCompositeOperation = "source-over";
      const bead = g.createRadialGradient(x - r * 0.3, y - r * 0.35, 0, x, y, r);
      bead.addColorStop(0, "#FFF6DF");
      bead.addColorStop(0.5, "#E8C58A");
      bead.addColorStop(1, "#8E6228");
      g.fillStyle = bead;
      g.beginPath();
      g.arc(x, y, r, 0, 6.3);
      g.fill();
    }

    // both ends fade out
    g.globalCompositeOperation = "destination-out";
    for (const [from, to] of [[0, 60], [H, H - 90]]) {
      const fade = g.createLinearGradient(0, from, 0, to);
      fade.addColorStop(0, "#000");
      fade.addColorStop(1, "rgba(0,0,0,0)");
      g.fillStyle = fade;
      g.fillRect(0, Math.min(from, to), W, Math.abs(to - from));
    }
    g.globalCompositeOperation = "source-over";
  };

  useEffect(() => {
    let alive = true;
    const build = () => {
      const [c, b] = [canvas.current, box.current];
      if (!alive || !c?.offsetWidth || !b) return;
      const [W, H] = [c.offsetWidth, b.offsetHeight + EDGE * 2];
      const tall = still ? H : Math.min(H, Math.max(innerHeight, 500) + 480);
      const dpr = Math.min(2, devicePixelRatio || 1, Math.max(1, Math.sqrt(3e6 / (W * tall))));
      const small = innerWidth <= 760;
      const origin = { x: c.getBoundingClientRect().left, y: b.getBoundingClientRect().top - EDGE };
      const headings = [...b.querySelectorAll("h3")];
      c.style.height = `${tall}px`;
      c.width = Math.round(W * dpr);
      c.height = Math.round(tall * dpr);
      const words = headings.map((el, i): Word => {
        const r = el.getBoundingClientRect();
        const size = parseFloat(getComputedStyle(el).fontSize);
        const text = el.textContent!.toUpperCase();
        const natural = [...text].reduce((sum, ch) => sum + GLYPHS[ch][0] + TRACKING, -TRACKING) * size;
        const slack = Math.max(0, Math.min(r.width - natural, size * (small ? 0.75 : 1.05)));
        return { text, size, natural, slack, x: r.left - origin.x, width: r.width, baseline: r.top - origin.y + r.height / 2 + size * 0.35, right: i % 2 === 1, stretch: 0, light: 0.34, left: 0, now: 0 };
      });
      scene.current = {
        g: c.getContext("2d", { willReadFrequently: !small })!, // on a large canvas these long strokes are far quicker without the GPU
        dpr, W, H, tall, offset: -1, words, small,
        cord: small ? 9 : Math.max(13, Math.min(20, W * 0.0125)),
        drawn: scene.current?.drawn ?? 0, mx: W / 2, my: H / 2, pull: 0,
      };
      draw(still ? 4 : performance.now() / 1000, still);
      headings.forEach((el) => (el.style.color = "transparent")); // the canvas draws them now
    };
    const ro = new ResizeObserver(build);
    ro.observe(box.current!);
    document.fonts.ready.then(build);
    return () => {
      alive = false;
      ro.disconnect();
    };
  }, [still]);

  useFrame(box, draw);

  return (
    <div ref={box} className="relative mt-9">
      <canvas ref={canvas} aria-hidden className="path-canvas" />
      <ol>
        {steps.map((s) => (
          <li key={s.word} className="path-step">
            <h3 className="path-word">{s.word}</h3>
            <p className="path-text">{s.text}</p>
          </li>
        ))}
      </ol>
    </div>
  );
}
