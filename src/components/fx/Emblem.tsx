import { useEffect, useRef, useState, type ReactNode } from "react";
import AceMark, { MARK_BOX } from "@/components/fx/AceMark";
import { pointer, useFrame, useStill } from "@/lib/motion";
import "./home.css";

/** x, y, z, tone. Tone picks the metal: 0 blue enamel, 1 gold, 2 ivory. */
type Point = [number, number, number, number];
type V3 = [number, number, number];
const SHAPES = ["ACE", "Code", "Build", "Connect"];
const GLOBE = 3;
const METALS = [
  [[15, 38, 107], [51, 105, 242], [204, 224, 255]],
  [[110, 74, 33], [212, 163, 94], [255, 240, 204]],
  [[168, 168, 171], [235, 240, 250], [255, 255, 255]],
];
const UNIT = 320 / 1020; // the traced logo is 1020 wide, the particle shapes are about 320
const R = Math.random;

/** Frees the page for a moment, so building the shapes never blocks scrolling. */
const breathe = () => new Promise((done) => setTimeout(done, 16));

/** Points for each shape, read off the logo's own drawing and off simple geometry for the other three. */
async function* shapes(svg: SVGSVGElement): AsyncGenerator<Point[]> {
  const S = 2;
  const [W, H] = [360 * S, 380 * S];
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const g = c.getContext("2d", { willReadFrequently: true })!;
  const clear = () => {
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.clearRect(0, 0, W, H);
    g.setTransform(S, 0, 0, S, 0, 0);
    g.strokeStyle = g.fillStyle = "#fff";
    g.lineCap = g.lineJoin = "round";
  };
  /** Keeps about `density` points for every painted pixel. */
  const collect = (out: Point[], density: number, depth: () => number, tone: number) => {
    const d = g.getImageData(0, 0, W, H).data;
    for (let i = 3, n = 0; i < d.length; i += 4, n++) {
      if (d[i] <= 30) continue;
      for (let k = density; R() < k; k--) out.push([(n % W) / S - 180, Math.floor(n / W) / S - 180, depth(), tone]);
    }
  };

  const ace: Point[] = [];
  const toBox = svg.getScreenCTM()!.inverse();
  for (const [tone, density, z] of [[0, 0.58, 0], [1, 1.24, -12], [2, 2.7, 18]]) {
    clear();
    svg.querySelectorAll<SVGGraphicsElement>(`[data-tone="${tone}"] :is(path, ellipse, circle, rect)`).forEach((el) => {
      const m = toBox.multiply(el.getScreenCTM()!);
      const u = UNIT * S;
      g.setTransform(m.a * u, m.b * u, m.c * u, m.d * u, (m.e - 590) * u + 180 * S, (m.f - 563) * u + 180 * S);
      const n = (name: string) => Number(el.getAttribute(name));
      const p = new Path2D(el.getAttribute("d") ?? undefined);
      if (el.localName === "ellipse") p.ellipse(n("cx"), n("cy"), n("rx"), n("ry"), 0, 0, 7);
      if (el.localName === "circle") p.arc(n("cx"), n("cy"), n("r"), 0, 7);
      if (el.localName === "rect") p.rect(n("x"), n("y"), n("width"), n("height"));
      const style = getComputedStyle(el);
      if (style.fill !== "none") g.fill(p);
      if (style.stroke !== "none") {
        g.lineWidth = Math.max(tone === 2 ? 15 : 7, parseFloat(style.strokeWidth));
        g.stroke(p);
      }
    });
    collect(ace, density, () => z + (R() - 0.5) * 3, tone);
    await breathe();
  }
  yield ace;

  // code: </>
  const code: Point[] = [];
  const stroke = (pts: [number, number][]) => {
    g.lineWidth = 21;
    g.beginPath();
    pts.forEach(([x, y], i) => (i ? g.lineTo(x + 180, y + 180) : g.moveTo(x + 180, y + 180)));
    g.stroke();
  };
  const thick = () => (R() - 0.5) * 26;
  clear();
  stroke([[-72, -72], [-142, 0], [-72, 72]]);
  stroke([[72, -72], [142, 0], [72, 72]]);
  collect(code, 0.68, thick, 0);
  clear();
  stroke([[30, -104], [-30, 104]]);
  collect(code, 0.95, thick, 1);
  yield code;

  // build: a chip with its legs
  const chip: Point[] = [];
  const iso = (x: number, y: number, z: number, tone: number) => {
    const [X, Y] = [(x - y) * Math.SQRT1_2, (x + y) * Math.SQRT1_2];
    const [cs, sn] = [Math.cos(0.95), Math.sin(0.95)];
    chip.push([X, Y * cs - z * sn + 14, Y * sn + z * cs, tone]);
  };
  const plate = (half: number, z: () => number, tone: number, count: number, edge = false) => {
    for (let i = 0; i < count; i++) {
      let [x, y] = [(R() * 2 - 1) * half, (R() * 2 - 1) * half];
      if (edge && R() < 0.5) x = Math.sign(x) * half;
      else if (edge) y = Math.sign(y) * half;
      iso(x, y, z(), tone);
    }
  };
  plate(98, () => 0, 0, 3000);
  plate(98, () => (R() < 0.45 ? 0 : -R() * 16), 0, 6500, true);
  plate(42, () => 26, 2, 3600);
  plate(42, () => (R() < 0.4 ? 26 : R() * 26), 2, 4200, true);
  for (const [cx, dx] of [[1, 0], [0, 1], [-1, 0], [0, -1]]) for (let j = 0; j < 9; j++) {
    const u = -80 + j * 20;
    for (let i = 0; i < 190; i++) {
      const [l, w] = [98 + R() * 30, u + (R() - 0.5) * 7];
      iso(cx * l - dx * w, dx * l + cx * w, l > 116 ? -8 - (l - 116) * 0.9 : -8, 1);
    }
    for (let i = 0; i < 95; i++) {
      const l = 42 + R() * 56;
      const f = Math.max(0.42, Math.min(1, (l - 46) / 26));
      iso(cx * l - dx * u * f, dx * l + cx * u * f, 1.5, 1);
    }
  }

  yield chip;

  // connect: a globe with linked nodes
  const globe: Point[] = [];
  const radius = 132;
  const onSphere = (i: number, n: number): V3 => {
    const y = 1 - ((i + 0.5) / n) * 2;
    const q = Math.sqrt(1 - y * y);
    return [Math.cos(i * 2.39996) * q, y, Math.sin(i * 2.39996) * q];
  };
  const add = ([x, y, z]: V3, r: number, tone: number) => globe.push([x * r, y * r, z * r, tone]);
  const at = (lat: number, lon: number): V3 => [Math.cos(lon) * Math.cos(lat), Math.sin(lat), Math.sin(lon) * Math.cos(lat)];
  for (let i = 0; i < 9000; i++) add(onSphere(i, 9000), radius, 0);
  for (let k = 1; k < 8; k++) {
    const lat = -Math.PI / 2 + (k * Math.PI) / 8;
    for (let i = 0; i < 700 * Math.cos(lat); i++) add(at(lat, R() * 6.2832), radius, 0);
  }
  for (let k = 0; k < 12; k++) for (let i = 0; i < 420; i++) add(at((R() - 0.5) * Math.PI, (k * Math.PI) / 6), radius, 0);
  const nodes = Array.from({ length: 34 }, (_, i) => onSphere(i, 34));
  nodes.forEach((n, i) => {
    for (let j = 0; j < 130; j++) {
      const e = [R() - 0.5, R() - 0.5, R() - 0.5];
      const l = Math.hypot(...e) || 1;
      globe.push([n[0] * radius + (e[0] / l) * 4.6, n[1] * radius + (e[1] / l) * 4.6, n[2] * radius + (e[2] / l) * 4.6, 2]);
    }
    [5, 8, 13].forEach((step, w) => {
      const m = nodes[i + step];
      if (!m || (i + w) % 2) return;
      for (let j = 0; j < 300; j++) {
        const t = j / 300;
        const v = n.map((a, k) => a + (m[k] - a) * t);
        const l = Math.hypot(...v) || 1;
        add([v[0] / l, v[1] / l, v[2] / l], radius * (1 + 0.2 * Math.sin(Math.PI * t)), 1);
      }
    });
  });
  yield globe;
}

interface Cloud { count: number; sets: Float32Array[]; random: Float32Array }

/**
 * Fits a shape to `count` particles, roughly ordered top to bottom,
 * so a particle never crosses the whole figure when the shape changes.
 */
function fit(all: Point[], count: number) {
  const buckets: Point[][] = Array.from({ length: 64 }, () => []);
  for (let i = 0; i < count; i++) {
    // a random sample without repeats while the points last
    const j = i % all.length;
    const k = j + Math.floor(R() * (all.length - j));
    [all[j], all[k]] = [all[k], all[j]];
    const at = Math.floor(((all[j][1] + (R() - 0.5) * 60 + 210) / 420) * 64);
    buckets[Math.max(0, Math.min(63, at))].push(all[j]);
  }
  const f = new Float32Array(count * 4);
  buckets.flat().forEach((p, i) => {
    f[i * 4] = p[0] + (R() - 0.5) * 0.3;
    f[i * 4 + 1] = p[1] + (R() - 0.5) * 0.3;
    f[i * 4 + 2] = p[2];
    f[i * 4 + 3] = p[3];
  });
  return f;
}

async function buildCloud(svg: SVGSVGElement): Promise<Cloud> {
  const count = innerWidth < 760 ? 13000 : 27000;
  const sets: Float32Array[] = [];
  for await (const points of shapes(svg)) {
    await breathe();
    sets.push(fit(points, count));
    await breathe();
  }
  const random = new Float32Array(count * 6);
  for (let i = 0; i < count; i++) {
    const [a, b, c] = [R(), R(), R()];
    const [th, ph] = [b * 6.2832, c * Math.PI];
    random.set([a, b, c, Math.cos(th) * Math.sin(ph), Math.sin(th) * Math.sin(ph), Math.cos(ph)], i * 6);
  }
  return { count, sets, random };
}

/** Each metal as 64 steps from shadow to highlight. */
const RAMP = new Float32Array(3 * 64 * 3);
METALS.forEach((metal, tone) => {
  for (let i = 0; i < 64; i++) {
    const l = i / 63;
    const a = l < 0.5 ? 0 : 1;
    for (let k = 0; k < 3; k++) RAMP[(tone * 64 + i) * 3 + k] = metal[a][k] + (metal[a + 1][k] - metal[a][k]) * (l * 2 - a);
  }
});
const STARS = Array.from({ length: 420 }, () => [R(), R(), R(), R() < 0.7 ? 0 : 1, R()]);
const smooth = (m: number) => (m <= 0 ? 0 : m >= 1 ? 1 : m * m * m * (m * (m * 6 - 15) + 10));

/** The club logo as a cloud of particles beside the text. A click bursts it into the next shape; the pointer pushes it aside. */
export default function Emblem({ children }: { children: ReactNode }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const svg = useRef<SVGSVGElement>(null);
  const cloud = useRef<Cloud | null>(null);
  const screen = useRef<{ g: CanvasRenderingContext2D; image: ImageData; px: Uint32Array; dpr: number } | null>(null);
  const s = useRef({ start: 0, a: 0, x: 0, from: 0, to: 0, next: 0, changed: -99, burst: -99 });
  const [shape, setShape] = useState(0);
  const [live, setLive] = useState(false);
  const still = useStill();

  // sampling the shapes takes a moment, so it happens just before the section arrives, not while the page loads
  useEffect(() => {
    if (still) return setLive(false);
    const c = canvas.current!;
    const size = () => {
      const [W, H] = [c.offsetWidth, c.offsetHeight];
      if (!W || !H) return;
      const dpr = Math.min(1.5, devicePixelRatio || 1, Math.sqrt(1.9e6 / (W * H)));
      c.width = Math.round(W * dpr);
      c.height = Math.round(H * dpr);
      const g = c.getContext("2d", { alpha: false, willReadFrequently: true })!;
      const image = g.createImageData(c.width, c.height);
      screen.current = { g, image, px: new Uint32Array(image.data.buffer), dpr };
    };
    let alive = true;
    const ro = new ResizeObserver(size);
    const io = new IntersectionObserver(
      async ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        cloud.current ??= await buildCloud(svg.current!);
        if (!alive) return;
        ro.observe(c);
        setLive(true);
      },
      { rootMargin: "75%" },
    );
    io.observe(c);
    return () => {
      alive = false;
      io.disconnect();
      ro.disconnect();
    };
  }, [still]);

  const go = (i: number) => {
    s.current.next = i;
    setShape(i);
  };

  useFrame(canvas, (t) => {
    const [scr, c, m] = [screen.current, cloud.current, s.current];
    if (!scr || !c) return;
    const r = canvas.current!.getBoundingClientRect();
    if (!m.start) {
      if (r.top > innerHeight * 0.86) return;
      m.start = t;
    }
    const { image, px, dpr } = scr;
    const { count, sets, random } = c;
    const [W, H, D] = [image.width, image.height, image.data];
    const { sin, cos, exp } = Math;
    const box = svg.current!.getBoundingClientRect();
    const [cx, cy] = [box.left - r.left + box.width / 2, box.top - r.top + (box.height * 413) / 930];
    const [mx, my] = [pointer.x - r.left, pointer.y - r.top];
    const over = my > 0 && my < r.height;
    const age = t - m.start;

    // turns gently by itself, or towards the pointer
    const limit = (v: number) => Math.max(-1, Math.min(1, v));
    m.a += ((over ? limit((mx - cx) / 700) * 0.6 : sin(t * 0.45) * 0.38) - m.a) * 0.05;
    m.x += ((over ? limit((my - cy) / 500) * -0.3 : sin(t * 0.33) * 0.1) - m.x) * 0.05;
    if (m.next !== m.to && t - m.changed > 1.7) Object.assign(m, { from: m.to, to: m.next, changed: t });

    const q = Math.max(0, t - m.burst) / 0.34;
    const burst = q < 14 ? q * exp(1 - q) : 0;
    const since = t - m.changed;
    const [A, Z] = [sets[m.from], sets[m.to]];
    const [solidA, solidZ] = [m.from > 1 ? 1 : 0, m.to > 1 ? 1 : 0];
    const [gc, gs, ca, sa, kx, sx] = [cos(t * 0.22), sin(t * 0.22), cos(m.a), sin(m.a), cos(m.x), sin(m.x)];
    const push = 1.16 - 0.16 * (1 - (1 - Math.min(1, age / 4.2)) ** 3);
    const scale = (box.width / 320) * push;
    const sweep = (((t * 0.17) % 1.5) - 0.25) * 620 - 220;

    px.fill(0xff000000);
    /** Adds one soft dot, spread over the four pixels it touches. */
    const put = (x: number, y: number, red: number, green: number, blue: number, a: number) => {
      const X = x * dpr - 0.5, Y = y * dpr - 0.5;
      const ix = Math.floor(X), iy = Math.floor(Y);
      if (ix < 0 || iy < 0 || ix >= W - 1 || iy >= H - 1) return;
      const fx = X - ix, fy = Y - iy;
      const i = (iy * W + ix) * 4;
      const j = i + W * 4;
      const w0 = (1 - fx) * (1 - fy) * a, w1 = fx * (1 - fy) * a, w2 = (1 - fx) * fy * a, w3 = fx * fy * a;
      D[i] += red * w0; D[i + 1] += green * w0; D[i + 2] += blue * w0;
      D[i + 4] += red * w1; D[i + 5] += green * w1; D[i + 6] += blue * w1;
      D[j] += red * w2; D[j + 1] += green * w2; D[j + 2] += blue * w2;
      D[j + 4] += red * w3; D[j + 5] += green * w3; D[j + 6] += blue * w3;
    };

    for (const [x, y, a, gold, b] of STARS) {
      const light = (0.25 + 0.75 * Math.abs(sin(t * (0.3 + b) + y * 6.3))) * (0.3 + 0.6 * a) * 1.3;
      put(((x + t * 0.003 * (0.3 + a)) % 1) * r.width, y * r.height, gold ? 232 : 150, gold ? 197 : 178, gold ? 138 : 255, light);
    }

    for (let i = 0; i < count; i++) {
      const i4 = i * 4, i6 = i * 6;
      const r0 = random[i6], r1 = random[i6 + 1], r2 = random[i6 + 2], ex = random[i6 + 3], ey = random[i6 + 4], ez = random[i6 + 5];
      let x = Z[i4], y = Z[i4 + 1], z = Z[i4 + 2], tone = Z[i4 + 3];
      const morph = smooth((since - r0 * 0.35 - (x + 150) * 0.0016) / 1.15);
      if (m.to === GLOBE) [x, z] = [x * gc + z * gs, -x * gs + z * gc];
      if (morph < 1) {
        let ax = A[i4], az = A[i4 + 2];
        const ay = A[i4 + 1];
        if (m.from === GLOBE) [ax, az] = [ax * gc + az * gs, -ax * gs + az * gc];
        const w = sin(morph * 3.1416) * (14 + 60 * r0 * r0);
        x = ax + (x - ax) * morph + ex * w;
        y = ay + (y - ay) * morph + ey * w;
        z = az + (z - az) * morph + ez * w;
        if (morph < 0.5) tone = A[i4 + 3];
      }
      // first arrival: spirals in from all around
      let k = (age - r0 * 0.8 - (sets[0][i4 + 1] + 180) * 0.0022) / 1.9;
      k = k <= 0 ? 0 : k >= 1 ? 1 : 1 - (1 - k) ** 4;
      if (k < 1) {
        const turn = (1 - k) * 2.6;
        const far = 260 + 420 * r0;
        const [cs, ss, fx, fy] = [cos(turn), sin(turn), ex * far, ey * far];
        const [qx, qy] = [cs * fx - ss * fy, ss * fx + cs * fy];
        x = qx + (x - qx) * k;
        y = qy + (y - qy) * k;
        z = ez * far + (z - ez * far) * k;
      }
      if (burst) {
        const b = burst * (60 + 190 * r0);
        x += ex * b; y += ey * b; z += ez * b;
      }
      if (r2 > 0.985) {
        x += sin(t * 1.1 + r1 * 40) * 6;
        y += cos(t + r0 * 40) * 6;
      }

      const x1 = x * ca + z * sa, z0 = -x * sa + z * ca;
      const y1 = y * kx - z0 * sx, z1 = y * sx + z0 * kx;
      const f = 900 / Math.max(200, 900 - z1);
      let X = cx + x1 * scale * f, Y = cy + y1 * scale * f;
      let light = 0.5 + 0.5 * sin(Math.atan2(y1, x1) * 2 + m.a * 5 + t * 0.4 + x1 * 0.006);
      light = 0.26 + 0.6 * light * light + (r1 - 0.5) * 0.16;
      const shine = (x1 + y1 * 0.6 - sweep) / 26;
      if (shine > -3 && shine < 3) light += exp(-shine * shine) * 0.75;
      if (over) {
        const dx = X - mx, dy = Y - my, d2 = dx * dx + dy * dy;
        if (d2 < 16000) {
          const w = exp(-d2 / 2600), n = Math.sqrt(d2) + 0.001;
          X += (dx / n) * w * (5 + 24 * r0);
          Y += (dy / n) * w * (5 + 24 * r0);
          light += w * 0.55;
        }
      }
      const solid = solidA * (1 - morph) + solidZ * morph;
      const near = Math.max(0, Math.min(1, (z1 + 120) / 230));
      const at = (tone * 64 + Math.max(0, Math.min(63, (light * 63) | 0))) * 3;
      const bright = (0.25 + 0.75 * k) * (1 - solid + solid * (0.22 + 0.9 * near * near * (3 - 2 * near))) * (0.8 + 0.55 * r2) * (dpr > 1.2 ? 1.5 : 1.35);
      put(X, Y, RAMP[at], RAMP[at + 1], RAMP[at + 2], bright);
    }
    scr.g.putImageData(image, 0, 0);
  });

  return (
    <section className="relative overflow-clip">
      <canvas ref={canvas} aria-hidden className={`pointer-events-none absolute inset-0 h-full w-full ${live ? "" : "invisible"}`} />
      <div className="shell relative grid items-center gap-x-[72px] gap-y-14 py-16 md:py-20 lg:grid-cols-[1.1fr_1fr]">
        <div>{children}</div>
        <div
          className="flex flex-col items-center gap-7"
          onClick={(e) => {
            if (!live || (e.target as Element).closest("button")) return;
            s.current.burst = performance.now() / 1000;
            go((shape + 1) % SHAPES.length);
          }}
        >
          <svg
            ref={svg}
            viewBox={MARK_BOX}
            role="img"
            aria-label="ACE logo"
            fill="none"
            stroke="currentColor"
            strokeLinejoin="round"
            className={`emblem h-auto w-full max-w-[480px] ${live ? "opacity-0" : ""}`}
          >
            <AceMark />
          </svg>
          <div role="group" aria-label="Change what the particles draw" className={`flex gap-1.5 ${live ? "" : "invisible"}`}>
            {SHAPES.map((name, i) => (
              <button
                key={name}
                type="button"
                aria-pressed={shape === i}
                onClick={() => go(i)}
                className="h-11 min-w-16 rounded-full px-3.5 text-base font-[550] text-muted-foreground transition-colors duration-150 hover:text-foreground aria-pressed:bg-surface-2 aria-pressed:text-foreground"
              >
                {name}
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
