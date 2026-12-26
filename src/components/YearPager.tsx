import { useEffect, useRef } from "react";
import { useStill } from "@/lib/motion";
import { completedEvents } from "@/data/completedEvents";

interface YearPagerProps {
  /** Years ordered newest-first. */
  years: string[];
  activeYear: string;
  onChange: (year: string) => void;
}

const BAR = 84; // height in px of the busiest year

/** Every academic year as a bar as tall as its number of events. Scrolls sideways on phones and keeps the chosen year in view. */
export default function YearPager({ years, activeYear, onChange }: YearPagerProps) {
  const still = useStill();
  const row = useRef<HTMLDivElement>(null);
  const counts = years.map((y) => completedEvents.filter((e) => e.academicYear === y).length);
  const most = Math.max(...counts);

  const moved = useRef(activeYear !== years[0]);
  useEffect(() => {
    if (!moved.current) return void (moved.current = true); // the first year is already in view
    const on = row.current?.querySelector<HTMLElement>("[aria-pressed=true]");
    if (on) row.current!.scrollTo({ left: on.offsetLeft - (row.current!.offsetWidth - on.offsetWidth) / 2, behavior: still ? "auto" : "smooth" });
  }, [activeYear, still]);

  return (
    <div
      ref={row}
      role="group"
      aria-label="Academic year"
      className="scrollbar-hide relative -mx-6 mb-12 flex gap-2 overflow-x-auto px-6 md:mx-0 md:px-0"
    >
      {years.map((y, i) => (
        <button
          key={y}
          type="button"
          aria-pressed={y === activeYear}
          onClick={() => onChange(y)}
          className="group flex min-w-[92px] flex-1 flex-col justify-end text-left -outline-offset-4"
        >
          <span className="text-xl font-semibold leading-none tracking-[-0.03em] text-muted-foreground transition-colors duration-150 group-hover:text-foreground group-aria-pressed:text-foreground">
            {counts[i]}
            <span className="sr-only"> events in</span>
          </span>
          <span
            aria-hidden
            style={{ height: Math.max(6, (counts[i] / most) * BAR) }}
            className="mt-2.5 block w-full rounded-t-md bg-[#1E2946] transition-colors duration-300 group-hover:bg-[#33406A] group-aria-pressed:bg-[linear-gradient(165deg,#F3DCA8,#B07F3C)]"
          />
          <span className="flex min-h-11 w-full items-center whitespace-nowrap border-t border-line text-base font-[550] tabular-nums text-muted-foreground transition-colors duration-150 group-hover:text-foreground group-aria-pressed:border-primary group-aria-pressed:text-foreground">
            {y}
          </span>
        </button>
      ))}
    </div>
  );
}
