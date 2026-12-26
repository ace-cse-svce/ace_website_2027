import { useEffect, useRef, useState, type CSSProperties } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { smallUrl } from "@/lib/assetUrl";
import { clamp01, pointer, useFrame, useStill } from "@/lib/motion";
import hills1 from "@/assets/hero/hills-1.webp";
import hills1Sm from "@/assets/hero/hills-1-sm.webp";
import hills2 from "@/assets/hero/hills-2.webp";
import hills2Sm from "@/assets/hero/hills-2-sm.webp";
import hills3 from "@/assets/hero/hills-3.webp";
import hills3Sm from "@/assets/hero/hills-3-sm.webp";
import hills4 from "@/assets/hero/hills-4.webp";
import hills4Sm from "@/assets/hero/hills-4-sm.webp";
import hills5 from "@/assets/hero/hills-5.webp";
import hills5Sm from "@/assets/hero/hills-5-sm.webp";
import foreground from "@/assets/hero/foreground.webp";
import foregroundSm from "@/assets/hero/foreground-sm.webp";
import student1 from "@/assets/hero/student-1.webp";
import student1Sm from "@/assets/hero/student-1-sm.webp";
import student2 from "@/assets/hero/student-2.webp";
import student2Sm from "@/assets/hero/student-2-sm.webp";
import student3 from "@/assets/hero/student-3.webp";
import student3Sm from "@/assets/hero/student-3-sm.webp";
import student4 from "@/assets/hero/student-4.webp";
import student4Sm from "@/assets/hero/student-4-sm.webp";
import student5 from "@/assets/hero/student-5.webp";
import student5Sm from "@/assets/hero/student-5-sm.webp";
import "./fx.css";

/** The full painting, and a smaller copy for phones. */
type Art = [string, string];
const small = "(max-width: 760px)";
const Painted = ({ art, ...img }: { art: Art; style: CSSProperties; "data-student"?: boolean }) => (
  <picture>
    <source media={small} srcSet={art[1]} />
    <img src={art[0]} alt="" {...img} />
  </picture>
);

/** Painted layers, back to front: image, top %, height %, how far the layer drifts with the pointer. */
const HILLS: [Art, number, number, number][] = [
  [[hills1, hills1Sm], 2.222, 47.778, 0.34],
  [[hills2, hills2Sm], 6.667, 46.667, 0.28],
  [[hills3, hills3Sm], 25.556, 36.667, 0.2],
  [[hills4, hills4Sm], 20, 51.111, 0.13],
  [[hills5, hills5Sm], 46.667, 48.889, 0.06],
];
/** left, top, width, height in % of the stage */
const STUDENTS: [Art, number, number, number, number][] = [
  [[student1, student1Sm], 36.311, 33.511, 7.856, 47.289],
  [[student2, student2Sm], 41.612, 36.29, 7.306, 43.979],
  [[student3, student3Sm], 46.395, 31.019, 8.091, 48.708],
  [[student4, student4Sm], 51.478, 33.067, 7.856, 47.289],
  [[student5, student5Sm], 57.097, 35.813, 7.463, 44.924],
];

/** Phones only: event photos that drift above and below the headline. */
const STRIPS = [
  ["2024-25/2024-25-women-who-pitch", "2019-20/2019-20-game-of-tags", "2023-24/2023-24-ar-vr-workshop", "2024-25/2024-25-uno-mania"],
  ["2024-25/2024-25-gauntlet-quest", "2022-23/2022-23-hackerrupt-22", "2019-20/2019-20-mindspar", "2023-24/2023-24-hackerrupt-24"],
];

/** Same as the phone layout in fx.css. Elsewhere the strips are hidden, and lazy photos in them are never downloaded. */
const STRIPS_SHOWN = "(max-width: 480px), (max-width: 900px) and (orientation: portrait)";

const PETAL = "M4 48V26A22 22 0 0 1 26 4H48V26A22 22 0 0 1 26 48Z";
const PETALS = ["web", "design", "photo", "marketing"];
const GEAR =
  "M41.9 9.8L43.5 0.4L56.5 0.4L58.1 9.8L63.0 11.1L69.2 3.8L80.4 10.3L77.1 19.3L80.7 22.9L89.7 19.6L96.2 30.8L88.9 37.0L90.2 41.9L99.6 43.5L99.6 56.5L90.2 58.1L88.9 63.0L96.2 69.2L89.7 80.4L80.7 77.1L77.1 80.7L80.4 89.7L69.2 96.2L63.0 88.9L58.1 90.2L56.5 99.6L43.5 99.6L41.9 90.2L37.0 88.9L30.8 96.2L19.6 89.7L22.9 80.7L19.3 77.1L10.3 80.4L3.8 69.2L11.1 63.0L9.8 58.1L0.4 56.5L0.4 43.5L9.8 41.9L11.1 37.0L3.8 30.8L10.3 19.6L19.3 22.9L22.9 19.3L19.6 10.3L30.8 3.8L37.0 11.1Z";

const Word = ({ children, delay }: { children: string; delay: number }) => (
  <span className="hx-word">
    <span style={{ animationDelay: `${delay}s` }}>{children}</span>
  </span>
);

/**
 * Effect 08. The headline words rise in; the painted sunrise sits in a small window inside the
 * first word and grows to fill the screen as you scroll.
 */
export default function HeroScene({ waiting }: { waiting: boolean }) {
  const root = useRef<HTMLElement>(null);
  const pin = useRef<HTMLDivElement>(null);
  const text = useRef<HTMLDivElement>(null);
  const scene = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const end = useRef<HTMLParagraphElement>(null);
  const slotRef = useRef<HTMLSpanElement>(null);
  const ease = useRef({ scroll: 0, x: 0, y: 0 });
  const still = useStill();
  const [strips] = useState(() => matchMedia(STRIPS_SHOWN).matches);

  const draw = (t: number, snap = false) => {
    if (!root.current || !pin.current || !scene.current || !stage.current) return;
    const outer = root.current.getBoundingClientRect();
    const box = pin.current.getBoundingClientRect();
    const [W, H] = [box.width, box.height];
    const s = ease.current;

    const goal = snap ? 0 : clamp01((box.top - outer.top) / Math.max(1, outer.height - H) / 0.8);
    s.scroll += (goal - s.scroll) * (snap ? 1 : 0.16);
    const e = s.scroll * s.scroll * (3 - 2 * s.scroll);

    // where the window sits, and how much to shrink the scene so the sun fills it
    const slot = slotRef.current!.getBoundingClientRect();
    const st = stage.current;
    const sun = st.offsetWidth * 0.072;
    const cx = st.offsetLeft + st.offsetWidth / 2;
    const cy = st.offsetTop + st.offsetHeight * 0.176 + st.offsetWidth * 0.036;
    const k0 = (slot.width * 0.56) / sun;
    const focusY = cy - sun * 0.02;
    const k = k0 + (1 - k0) * e;
    const tx = (slot.left - box.left + slot.width / 2 - cx * k0) * (1 - e);
    const ty = (slot.top - box.top + slot.height / 2 - focusY * k0) * (1 - e);

    const L = (slot.left - box.left) * (1 - e);
    const T = (slot.top - box.top) * (1 - e);
    const R = slot.right - box.left + (W - slot.right + box.left) * e;
    const B = slot.bottom - box.top + (H - slot.bottom + box.top) * e;
    scene.current.style.transform = `translate(${tx.toFixed(2)}px,${ty.toFixed(2)}px) scale(${k.toFixed(4)})`;
    scene.current.style.clipPath =
      e > 0.999
        ? "none"
        : `inset(${((T - ty) / k).toFixed(2)}px ${(W - (R - tx) / k).toFixed(2)}px ${(H - (B - ty) / k).toFixed(2)}px ${((L - tx) / k).toFixed(2)}px)`;
    scene.current.style.opacity = "1";

    text.current!.style.opacity = (1 - clamp01((e - 0.35) / 0.4)).toFixed(3);
    text.current!.style.visibility = e > 0.9 ? "hidden" : "visible";
    const o = clamp01((s.scroll - 0.8) / 0.18);
    end.current!.style.opacity = o.toFixed(3);
    end.current!.style.transform = `translateY(${((1 - o) * 26).toFixed(1)}px)`;

    if (snap) return;
    const onScreen = pointer.x > -1e4;
    // touch screens have no pointer to follow, so the hills drift slowly by themselves
    s.x += ((onScreen ? pointer.x / innerWidth - 0.5 : 0.5 * Math.sin(t * 0.45)) - s.x) * 0.045;
    s.y += ((onScreen ? pointer.y / innerHeight - 0.5 : 0) - s.y) * 0.045;
    st.querySelectorAll<HTMLElement>("[data-depth]").forEach((layer) => {
      const near = 1 - Number(layer.dataset.depth) / 0.42;
      const dx = -s.x * W * 0.026 * (0.12 + near * 0.95);
      const dy = (1 - e) * 60 * near - s.y * 9 * near;
      layer.style.transform = `translate3d(${dx.toFixed(2)}px,${dy.toFixed(2)}px,0)`;
    });
    st.querySelectorAll<HTMLElement>("[data-student]").forEach((el, i) => {
      el.style.opacity = Math.min(1, e * 7).toFixed(2);
      el.style.transform = `scaleY(${(1 + 0.0045 * Math.sin(t * 1.5 + i * 1.3)).toFixed(4)}) rotate(${(0.35 * Math.sin(t * 0.7 + i * 2.1)).toFixed(3)}deg)`;
    });
  };

  useFrame(root, draw);

  // reduced motion: draw the finished still, and again when the size changes
  useEffect(() => {
    if (!still) return;
    const redraw = () => draw(0, true);
    redraw();
    document.fonts?.ready.then(redraw);
    window.addEventListener("resize", redraw);
    return () => window.removeEventListener("resize", redraw);
  }, [still]);

  return (
    <section id="home" ref={root} className={`hx ${waiting ? "is-waiting" : ""}`}>
      <div ref={pin} className="hx-pin">
        <div ref={text} className="hx-text z-[1]">
          <h1 aria-label="Association of Computer Engineers" className="hx-h1">
            <span aria-hidden className="hx-line hx-l1">
              <Word delay={0.05}>ASSOCI</Word>
              <span ref={slotRef} className="hx-shape" />
              <Word delay={0.12}>ATION</Word>
            </span>
            <span aria-hidden className="hx-line hx-l2">
              <span className="hx-of">of</span>
              <Word delay={0.2}>COM</Word>
              {/* the five teams as one mark */}
              <svg viewBox="0 0 100 100" className="hx-shape hx-petals">
                {PETALS.map((team, i) => (
                  <path key={team} d={PETAL} transform={`rotate(${i * 90} 50 50)`} style={{ fill: `hsl(var(--team-${team}))` }} />
                ))}
                <circle cx="50" cy="50" r="13" stroke="#000" strokeWidth="5" style={{ fill: "hsl(var(--team-content))" }} />
              </svg>
              <Word delay={0.27}>PUTER</Word>
            </span>
            <span aria-hidden className="hx-line hx-l3">
              <Word delay={0.35}>ENGIN</Word>
              <span className="hx-shape">
                <svg viewBox="0 0 100 100" className="hx-gear fill-foreground">
                  <path d={GEAR} />
                </svg>
                <svg viewBox="0 0 100 100" fill="none" stroke="#000" strokeWidth="7.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M36 35L22 50L36 65M64 35L78 50L64 65M56 28L44 72" />
                </svg>
              </span>
              <Word delay={0.42}>EERS</Word>
            </span>
          </h1>
          <p className="hx-note hx-n1">
            The student-run club of <br />
            Computer Science at SVCE
          </p>
          <p className="hx-note hx-n2">Workshops<br />&amp; seminars</p>
          <p className="hx-note hx-n3">Hackathons<br />&amp; contests</p>
          <p className="hx-note hx-n4">Symposiums<br />&amp; guest lectures</p>
          <div className="hx-cta">
            <Button asChild size="lg">
              <Link to="/events">See our events <ArrowUpRight aria-hidden /></Link>
            </Button>
            <Link to="/teams" className="quiet-link whitespace-nowrap">Meet the team</Link>
          </div>
          {STRIPS.map((strip, i) => (
            <div key={i} aria-hidden className="hx-strip">
              <div>
                {[...strip, ...strip].map((photo, j) => (
                  <img key={j} {...{ fetchpriority: "low" }} loading={strips ? "eager" : "lazy"} decoding="async" src={smallUrl(`/events/completed/${photo}.jpg`, 480)} alt="" />
                ))}
              </div>
            </div>
          ))}
        </div>

        <div ref={scene} className="sc">
          <div aria-hidden className="sc-sky" />
          <div
            ref={stage}
            className="sc-stage"
            role="img"
            aria-label="Painted sunrise over hills in ACE's team colours. Five students stand on a hilltop with their backs to us: one with a camera, one with a bag of books, one with headphones and a laptop, one with a megaphone and one with a tube of drawings."
          >
            <div data-depth="0.42" className="sc-layer"><div className="sc-sun" /></div>
            {HILLS.map(([art, top, height, depth]) => (
              <div key={art[0]} data-depth={depth} className="sc-layer">
                <Painted art={art} style={{ left: 0, width: "100%", top: `${top}%`, height: `${height}%` }} />
              </div>
            ))}
            <div data-depth="0.015" className="sc-layer">
              {STUDENTS.map(([art, left, top, width, height]) => (
                <Painted
                  key={art[0]}
                  data-student
                  art={art}
                  style={{ left: `${left}%`, top: `${top}%`, width: `${width}%`, height: `${height}%`, transformOrigin: "50% 97%" }}
                />
              ))}
            </div>
            <div data-depth="-0.05" className="sc-layer">
              <Painted art={[foreground, foregroundSm]} style={{ left: 0, width: "100%", top: "66.667%", height: "33.333%" }} />
            </div>
          </div>
        </div>
        <p ref={end} className="hx-end z-[2]">
          Run by students at Sri Venkateswara College of Engineering
        </p>
      </div>
    </section>
  );
}
