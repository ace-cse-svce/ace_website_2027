import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import AsciiPhoto from "@/components/fx/AsciiPhoto";
import { years } from "@/data/years";
import { isStill } from "@/lib/motion";
import "./fx/home.css";

const STEP = 360 / years.length; // degrees for each year
const LAST = years.length - 1;
const HALF = STEP / 2 - 1.6;
const [INNER, OUTER] = [224, 370];
const COLOURS = ["web", "design", "content", "marketing", "photo"];
const EVENT = (OUTER - INNER) / Math.max(...years.map((y) => y.count));

const arc = (r: number, half: number) => {
  const [x, y] = [r * Math.cos((half * Math.PI) / 180), r * Math.sin((half * Math.PI) / 180)];
  return `M${x.toFixed(1)} ${(-y).toFixed(1)}A${r.toFixed(1)} ${r.toFixed(1)} 0 0 1 ${x.toFixed(1)} ${y.toFixed(1)}`;
};
const wrap = (n: number, by: number) => ((n % by) + by) % by;

/** The archive as a wheel: one bar for each year, longer when it had more events. Drag it, tap a year, or use the buttons. */
export default function YearWheel() {
  const wheel = useRef<SVGSVGElement>(null);
  const [turn, setTurn] = useState(isStill() ? -LAST * STEP : -3 * STEP); // degrees; year i is chosen at -STEP * i
  const [waiting, setWaiting] = useState(!isStill());
  const [drag, setDrag] = useState(false);
  const at = wrap(Math.round(-turn / STEP), years.length);
  const year = years[at];

  useEffect(() => {
    if (!waiting) return;
    const io = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      setWaiting(false);
      setTurn(-LAST * STEP);
    }, { threshold: 0.35 });
    io.observe(wheel.current!);
    return () => io.disconnect();
  }, [waiting]);

  const step = (by: number) => setTurn((v) => (Math.round(v / STEP) - by) * STEP);

  const grab = (e: PointerEvent) => {
    if (e.button) return;
    const box = wheel.current!.getBoundingClientRect();
    const [cx, cy] = [box.left + box.width / 2, box.top + box.height / 2];
    const angle = (ev: { clientX: number; clientY: number }) => (Math.atan2(ev.clientY - cy, ev.clientX - cx) * 180) / Math.PI;
    let [last, now, far] = [angle(e), turn, 0];
    const move = (ev: globalThis.PointerEvent) => {
      const a = angle(ev);
      const by = wrap(a - last + 180, 360) - 180;
      [last, now, far] = [a, now + by, far + Math.abs(by)];
      if (far < 3) return;
      setDrag(true);
      setTurn(now);
    };
    const up = (ev: globalThis.PointerEvent) => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
      setDrag(false);
      if (far >= 3) return setTurn(Math.round(now / STEP) * STEP);
      if (ev.type !== "pointerup") return;
      // a tap: bring that year round the short way
      const facing = parseFloat(getComputedStyle(wheel.current!).getPropertyValue("--at"));
      setTurn(turn - Math.round((wrap(angle(ev) - facing + 180, 360) - 180) / STEP) * STEP);
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);
  };

  return (
    <section className="overflow-clip">
      <div className="shell grid items-center gap-x-16 gap-y-5 py-10 sm:gap-y-8 sm:py-16 md:py-24 lg:grid-cols-[1fr_1.15fr]">
        <div className="lg:self-end">
          <h2 className="display">Year by year</h2>
          <p className="lede mt-5 max-w-[460px]">
            A longer bar means more events. Turn the wheel to go back in time.
          </p>
        </div>

        <div className="relative mx-auto w-full max-w-[660px] lg:row-span-2">
          <svg
            ref={wheel}
            aria-hidden
            viewBox="-440 -440 880 880"
            className="wheel"
            data-waiting={waiting || undefined}
            data-drag={drag || undefined}
            style={{ "--turn": `${turn}deg` } as CSSProperties}
            onPointerDown={grab}
          >
            <circle r="440" fill="transparent" />
            <circle r={OUTER + 6} fill="none" stroke="hsl(var(--line))" />
            <g className="wheel-turn">
              {years.map((y, i) => (
                <g key={y.name} transform={`rotate(${i * STEP})`} className="wheel-year" data-on={i === at || undefined} style={{ "--team": `var(--team-${COLOURS[i % 5]})` } as CSSProperties}>
                  <path d={arc((INNER + OUTER) / 2, HALF)} className="wheel-slot" strokeWidth={OUTER - INNER} />
                  <path
                    d={arc(INNER + (y.count * EVENT) / 2, HALF)}
                    className="wheel-bar"
                    style={{ strokeWidth: y.count * EVENT, animationDelay: `${i * 60}ms` }}
                  />
                  <g transform="translate(419 0)">
                    <text className="wheel-name" style={{ "--a": `${i * STEP}deg` } as CSSProperties}>{y.name.slice(2)}</text>
                  </g>
                </g>
              ))}
            </g>
            <path d={arc(OUTER + 6, HALF)} className="wheel-at" fill="none" stroke="hsl(var(--primary))" strokeWidth="6" />
          </svg>
          <AsciiPhoto src={year.photo} alt={year.alt} sizes="(min-width: 760px) 420px, 60vw" cell={innerWidth < 760 ? 6 : 8} className="pointer-events-none absolute left-1/2 top-1/2 aspect-square w-[47.5%] -translate-x-1/2 -translate-y-1/2 rounded-full" />
        </div>

        <div className="lg:self-start">
          <div className="flex items-center justify-between gap-4 lg:max-w-[460px]">
            <p aria-live="polite" className="text-[clamp(44px,5vw,68px)] font-[560] leading-none tracking-[-0.05em]">{year.name}</p>
            <div className="flex gap-2">
              <button type="button" className="icon-btn" aria-label="Previous year" onClick={() => step(-1)}><ChevronLeft aria-hidden size={22} /></button>
              <button type="button" className="icon-btn" aria-label="Next year" onClick={() => step(1)}><ChevronRight aria-hidden size={22} /></button>
            </div>
          </div>
          <p aria-live="polite" className="mt-3 min-h-[84px] sm:mt-5 max-w-[460px] text-lg leading-normal">{year.text}</p>
          <ul className="mt-4 max-w-[460px] border-t border-line">
            {year.events.map(([name, to]) => (
              <li key={to} className="border-b border-line">
                <Link to={to} className="flex min-h-[46px] items-center justify-between gap-4 font-semibold transition-colors duration-150 hover:text-primary">
                  {name} <ArrowUpRight aria-hidden size={18} className="shrink-0 text-muted-foreground" />
                </Link>
              </li>
            ))}
          </ul>
          <Button asChild size="lg" className="mt-6">
            <Link to={`/events?in=${year.name}#archive`}>See all {year.count} events</Link>
          </Button>
        </div>
      </div>
    </section>
  );
}
