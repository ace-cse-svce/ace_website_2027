import { useRef } from "react";
import { clamp01, useFrame } from "@/lib/motion";

const COLOURS = ["web", "design", "content", "marketing", "photo"];
const SHIFT = ["0%", "10%", "4.5%"];
const ease = (v: number) => {
  const c = clamp01(v);
  return c * c * (3 - 2 * c);
};

/** One line that becomes a wall: the five team colours open outwards from the middle, close, then open for good. */
export default function WeAreAce() {
  const root = useRef<HTMLElement>(null);
  const run = useRef({ start: 0, last: 0, done: false });

  useFrame(root, (t) => {
    const m = run.current;
    if (t - m.last > 0.5) Object.assign(m, { start: 0, done: false }); // came back into view: play again
    m.last = t;
    if (m.done) return;
    if (!m.start && root.current!.getBoundingClientRect().top < innerHeight * 0.72) m.start = t;

    let e = m.start ? t - m.start : 0;
    const finale = e >= 5.6;
    if (finale) e -= 5.6;
    let open = clamp01(e - 0.35);
    let zoom = 1 + 0.13 * ease((e - 0.9) / 2.8);
    if (!finale && e > 3.7) {
      const k = ease((e - 3.7) / 0.55);
      open = 1 - k;
      zoom = 1.13 - 0.13 * k;
    }
    m.done = finale && e > 3.8;

    root.current!.querySelectorAll<HTMLElement>("[data-cell]").forEach((cell) => {
      const [x, y] = cell.dataset.cell!.split(",").map(Number);
      const distance = Math.abs(x) + Math.abs(y) * 0.45;
      const shown = distance ? ease((open * 3.9 - distance) / 0.95) : 1;
      const [hide, half] = [`${(100 * (1 - shown)).toFixed(1)}%`, `${(50 * (1 - shown)).toFixed(1)}%`];
      cell.style.clipPath = shown >= 1 ? "none" : x < 0 ? `inset(0 0 0 ${hide})` : x > 0 ? `inset(0 ${hide} 0 0)` : `inset(0 ${half})`;
    });
    (root.current!.firstElementChild!.firstElementChild as HTMLElement).style.transform = `scale(${zoom.toFixed(4)})`;
  });

  return (
    <section ref={root} onMouseEnter={() => run.current.done && Object.assign(run.current, { start: 0, done: false })} className="overflow-clip border-y border-line">
      <h2
        aria-label="We are ACE"
        className="whitespace-nowrap py-[0.42em] uppercase"
        style={{ fontSize: "clamp(32px, 9.4vw, 152px)", lineHeight: 1.1, fontWeight: 620, fontStretch: "104%", letterSpacing: "-0.045em", wordSpacing: "0.06em" }}
      >
        <span aria-hidden className="block">
          {[-2, -1, 0, 1, 2].map((y) => (
            <span key={y} className="flex justify-center gap-[0.36em]" style={{ transform: `translateX(${SHIFT[Math.abs(y)]})` }}>
              {[-2, -1, 0, 1, 2].map((x) => (
                <span key={x} data-cell={`${x},${y}`} className="block flex-none" style={{ color: x || y ? `hsl(var(--team-${COLOURS[y + 2]}))` : undefined }}>
                  We are ACE
                </span>
              ))}
            </span>
          ))}
        </span>
      </h2>
    </section>
  );
}
