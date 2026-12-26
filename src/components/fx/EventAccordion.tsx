import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import SmartImage from "@/components/SmartImage";
import { useFrame } from "@/lib/motion";
import "./fx.css";

export interface AccordionEvent {
  name: string;
  when: string;
  text: string;
  image: string;
  alt: string;
  position?: string;
  to: string;
}

/** Effects 01 and 07. One panel opens at a time; the whole strip leans a little with scroll speed, like jelly. */
export default function EventAccordion({ events }: { events: AccordionEvent[] }) {
  const [open, setOpen] = useState(0);
  const root = useRef<HTMLDivElement>(null);
  const spring = useRef({ y: scrollY, v: 0, lean: 0 });

  useFrame(root, () => {
    const s = spring.current;
    const moved = Math.max(-60, Math.min(60, s.y - scrollY));
    s.y = scrollY;
    s.v = (s.v + (moved * 0.05 - s.lean) * 0.14) * 0.8;
    s.lean += s.v;
    root.current!.style.transform = Math.abs(s.lean) < 0.01 ? "" : `skewY(${s.lean.toFixed(3)}deg)`;
  });

  return (
    <div ref={root} className="acc">
      {events.map((e, i) => {
        const on = i === open;
        return (
          <article key={e.name} className="acc-panel" data-open={on} onPointerEnter={(ev) => ev.pointerType === "mouse" && setOpen(i)}>
            <SmartImage src={e.image} alt={on ? e.alt : ""} sizes="(min-width: 761px) 960px, 72vw" className="absolute inset-0" imgStyle={{ objectPosition: e.position }} />
            <div
              aria-hidden
              className={`absolute inset-0 transition-opacity duration-500 ${on ? "bg-gradient-to-t from-black via-black/60 via-35% to-transparent to-75%" : "bg-black/55"}`}
            />
            {on ? (
              <div className="absolute inset-x-0 bottom-0 max-w-[600px] p-6 animate-in fade-in slide-in-from-bottom-2 fill-mode-both duration-500 delay-150 md:p-7">
                <p className="font-semibold">{e.when}</p>
                <h3 className="mt-1 title">{e.name}</h3>
                <p className="mt-2 leading-[1.5]">{e.text}</p>
                <Link to={e.to} className="quiet-link mt-2">
                  Read about {e.name} <ArrowRight aria-hidden size={18} />
                </Link>
              </div>
            ) : (
              <button
                type="button"
                aria-label={`Show ${e.name}`}
                onClick={() => setOpen(i)}
                onFocus={(ev) => ev.currentTarget.matches(":focus-visible") && setOpen(i)}
                className="absolute inset-0 flex w-full items-end p-5 text-left -outline-offset-4"
              >
                <span className="whitespace-nowrap text-base font-bold min-[360px]:text-lg sm:text-xl md:rotate-180 md:[writing-mode:vertical-rl]">{e.name}</span>
              </button>
            )}
          </article>
        );
      })}
    </div>
  );
}
