import { useRef, useState } from "react";
import SmartImage from "@/components/SmartImage";
import { portrait, type TeamMember } from "@/data/teams";
import { isStill } from "@/lib/motion";
import "./fx.css";

/** Everyone side by side as slim photos. Pointing at, tapping or tabbing to one draws it open like a curtain. */
export default function PeoplePanels({ people }: { people: TeamMember[] }) {
  const row = useRef<HTMLUListElement>(null);
  const [open, setOpen] = useState(0);

  const show = (i: number) => {
    setOpen(i);
    // on phones the row is wider than the screen: bring the opening panel to the middle
    const r = row.current!;
    if (r.scrollWidth <= r.clientWidth) return;
    const { slim, wide, gap } = Object.fromEntries(["slim", "wide", "gap"].map((k) => [k, parseFloat(getComputedStyle(r).getPropertyValue(`--${k}`))]));
    r.scrollTo({ left: 24 + i * (slim + gap) - (r.clientWidth - wide) / 2, behavior: isStill() ? "auto" : "smooth" });
  };

  return (
    <ul ref={row} className="people">
      {people.map((m, i) => (
        <li key={m.name} className="person" data-open={i === open || undefined}>
          <SmartImage src={m.image} alt="" sizes="(max-width: 760px) 72vw, 440px" className="person-photo" imgStyle={portrait(m)} />
          <div aria-hidden className="person-text">
            <span className="block text-xl font-semibold leading-tight tracking-[-0.02em] sm:text-2xl lg:text-[28px]">{m.name}</span>
            <span className="mt-1.5 block text-lg leading-snug text-foreground/85">{m.role}</span>
          </div>
          <button
            type="button"
            aria-label={`${m.name}, ${m.role}`}
            aria-pressed={i === open}
            onClick={() => show(i)}
            onFocus={(e) => e.target.matches(":focus-visible") && show(i)}
            onPointerEnter={(e) => e.pointerType === "mouse" && setOpen(i)}
          />
        </li>
      ))}
    </ul>
  );
}
