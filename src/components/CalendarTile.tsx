import { Instagram } from "lucide-react";
import { Button } from "@/components/ui/button";
import { INSTAGRAM } from "@/data/contact";
import "@/components/fx/home.css";

/** Shown on Events while nothing is announced: an empty month, with a light looking for the next date. */
export default function CalendarTile() {
  return (
    <div className="cal">
      <div className="relative z-[1] flex flex-col items-start">
        <h2 className="title max-w-[11em]">Nothing on the calendar right now</h2>
        <p className="mt-3 max-w-[360px] text-lg text-[#DCE5FF]">New events are announced on Instagram first, then here.</p>
        <Button asChild size="lg" className="mt-6">
          <a href={INSTAGRAM} target="_blank" rel="noopener noreferrer"><Instagram aria-hidden /> Follow @acesvce</a>
        </Button>
      </div>
      <div aria-hidden className="cal-month">
        {Array.from({ length: 21 }, (_, i) => (
          <span key={i} style={{ animationDelay: `${((i * 8) % 21) * 0.33}s` }} />
        ))}
      </div>
    </div>
  );
}
