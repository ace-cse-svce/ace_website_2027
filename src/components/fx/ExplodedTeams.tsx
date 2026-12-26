import { useEffect, useRef, useState, type CSSProperties } from "react";
import { Camera, Code2, Megaphone, PenTool, Type, type LucideIcon } from "lucide-react";
import { isStill } from "@/lib/motion";
import type { TeamName } from "@/data/teams";
import "./fx.css";

interface Layer { team: TeamName; label: string; note: string; colour: string; Icon: LucideIcon }

/** Bottom to top. */
const LAYERS: Layer[] = [
  { team: "Photography Team", label: "Photography", note: "Captures every event", colour: "photo", Icon: Camera },
  { team: "Marketing And Outreach Team", label: "Marketing", note: "Gets people to show up", colour: "marketing", Icon: Megaphone },
  { team: "Content Team", label: "Content", note: "Writes the words", colour: "content", Icon: Type },
  { team: "Design Team", label: "Design", note: "Makes the posters", colour: "design", Icon: PenTool },
  { team: "Web Team", label: "Web", note: "Builds this website", colour: "web", Icon: Code2 },
];

/** Effect 06. The club taken apart into its five teams. Pointing at a team opens the stack above it; picking one selects that team. */
export default function ExplodedTeams({ selected, onSelect }: { selected: TeamName; onSelect: (team: TeamName) => void }) {
  const root = useRef<HTMLDivElement>(null);
  const picked = LAYERS.findIndex((l) => l.team === selected);
  const [hover, setHover] = useState(-1);
  const open = hover >= 0 ? hover : picked;

  // comes apart once, when first seen; the browser runs it from the closed stack to the resting styles below
  useEffect(() => {
    if (isStill()) return;
    const io = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      io.disconnect();
      const opening = { duration: 1100, delay: 250, easing: "cubic-bezier(0.25, 1, 0.5, 1)", fill: "backwards" } as const;
      const closed = 16; // px between two layers
      const all = (part: string) => root.current!.querySelectorAll(`[data-ex=${part}]`);
      all("layer").forEach((el, i) => el.animate({ transform: [`translateZ(${closed * i}px)`, (el as HTMLElement).style.transform] }, opening));
      all("name").forEach((el, i) => el.animate({ transform: [`translateY(calc(50% - ${closed * 0.848 * i}px))`, (el as HTMLElement).style.transform] }, opening));
      all("names").forEach((el) => el.animate({ opacity: [0, 1] }, { duration: 310, delay: 425, fill: "backwards" }));
    });
    io.observe(root.current!);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={root} className="ex">
      <div
        aria-hidden
        className="absolute"
        style={{
          left: "calc(var(--s) * 0.2071)", bottom: "calc(120px - var(--s) / 2)", width: "var(--s)", height: "var(--s)",
          transformStyle: "preserve-3d", transform: "rotateX(58deg) rotateZ(-45deg)",
        }}
      >
        {LAYERS.map((l, i) => {
          const lift = open >= 0 && i > open ? 70 : 0;
          return (
            <div key={l.team} data-ex="layer" className="absolute inset-0" style={{ transformStyle: "preserve-3d", transform: `translateZ(calc(var(--g) * ${i}))` }}>
              <div
                className="ex-plate"
                data-dim={(open >= 0 && open !== i) || undefined}
                onClick={() => onSelect(l.team)}
                style={{ "--team": `var(--team-${l.colour})`, transform: `translateZ(${lift}px)` } as CSSProperties}
              >
                <span className="ex-top"><l.Icon strokeWidth={1.6} /></span>
                <span className="ex-side ex-left" />
                <span className="ex-side ex-right" />
              </div>
            </div>
          );
        })}
      </div>

      <div data-ex="names" className="absolute right-0" style={{ left: "calc(var(--s) * 1.4142 + 4px)", bottom: 120 }}>
        {LAYERS.map((l, i) => (
          <div
            key={l.team}
            data-ex="name"
            className="absolute inset-x-0 bottom-0"
            style={{ transform: `translateY(calc(50% - var(--g) * ${(0.848 * i).toFixed(3)}))` }}
          >
            <button
              type="button"
              aria-pressed={picked === i}
              onClick={() => onSelect(l.team)}
              onPointerEnter={(e) => e.pointerType === "mouse" && setHover(i)}
              onPointerLeave={() => setHover(-1)}
              className="group flex min-h-14 w-full items-center gap-2 sm:gap-3 text-left leading-tight transition-transform duration-500"
              style={{ transform: `translateY(${open >= 0 && i > open ? -0.848 * 70 : 0}px)` }}
            >
              <span aria-hidden className="h-[3px] w-3 shrink-0 origin-left transition-transform duration-300 group-hover:scale-x-125 group-aria-pressed:scale-x-125 sm:w-6" style={{ background: `hsl(var(--team-${l.colour}))` }} />
              <span>
                <span className="block text-base lg:text-lg lg:leading-tight font-bold decoration-1 underline-offset-4 group-hover:underline group-aria-pressed:underline">{l.label}</span>
                <span className="ex-note mt-0.5 block text-sm font-medium text-muted-foreground">{l.note}</span>
              </span>
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
