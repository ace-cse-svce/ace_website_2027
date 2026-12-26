import { useRef, useState, type PointerEvent } from "react";
import SmartImage from "@/components/SmartImage";
import { portrait, type TeamMember } from "@/data/teams";
import "./fx.css";

/**
 * Everyone side by side as slim photos; the chosen one is drawn open like a curtain.
 * On phones the open photo takes the full width, with a small face for each person below it.
 */
export default function PeoplePanels({ people }: { people: TeamMember[] }) {
  const [open, setOpen] = useState(0);
  const from = useRef(0);

  /** A sideways swipe on the open photo goes to the next person. */
  const swipe = (e: PointerEvent) => {
    const by = e.clientX - from.current;
    if (e.pointerType === "touch" && Math.abs(by) > 40) setOpen((v) => (v + (by < 0 ? 1 : -1) + people.length) % people.length);
  };

  return (
    <ul className="people">
      {people.map((m, i) => (
        <li key={m.name} className="person" data-open={i === open || undefined}>
          <div className="person-card" onPointerDown={(e) => (from.current = e.clientX)} onPointerUp={swipe}>
            <SmartImage src={m.image} alt="" sizes="(max-width: 760px) 72vw, 440px" className="person-photo" imgStyle={portrait(m)} />
            <div aria-hidden className="person-text">
              <span className="block text-2xl font-semibold leading-tight tracking-[-0.02em] lg:text-[28px]">{m.name}</span>
              <span className="mt-1.5 block text-lg leading-snug text-foreground/85">{m.role}</span>
            </div>
          </div>
          <button
            type="button"
            aria-label={`${m.name}, ${m.role}`}
            aria-pressed={i === open}
            onClick={() => setOpen(i)}
            onFocus={(e) => e.target.matches(":focus-visible") && setOpen(i)}
            onPointerEnter={(e) => e.pointerType === "mouse" && setOpen(i)}
          >
            <SmartImage src={m.image} alt="" sizes="48px" className="person-face" imgStyle={portrait(m)} />
          </button>
        </li>
      ))}
    </ul>
  );
}
