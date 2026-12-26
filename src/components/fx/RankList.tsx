import { useRef, useState } from "react";
import { GripVertical } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useStill } from "@/lib/motion";
import { moveItem } from "@/lib/utils";

const PITCH = 82; // row height plus gap, in px
const WANTS = ["Workshops", "Hackathons", "Guest lectures", "Technical contests", "Symposiums"];

const mailto = (order: string[]) =>
  `mailto:ace@svce.ac.in?subject=${encodeURIComponent("Joining ACE")}&body=${encodeURIComponent(
    `Hi ACE,\n\nThis is what I want most, in order:\n${order.map((n, i) => `${i + 1}. ${n}`).join("\n")}\n\nName:\nYear and department:\n`,
  )}`;

/** Effect 11, "Draft Lift". Pick a card up, the others make room, drop it. Arrow keys on the grip do the same. */
export default function RankList() {
  const [order, setOrder] = useState(WANTS);
  const [past, setPast] = useState<string[] | null>(null);
  const [said, setSaid] = useState("");
  const list = useRef<HTMLOListElement>(null);
  const still = useStill();

  const move = (from: number, to: number) => {
    if (from === to || to < 0 || to >= order.length) return;
    setPast(order);
    setOrder(moveItem(order, from, to));
    setSaid(`${order[from]} is now number ${to + 1}.`);
  };

  const lift = (e: React.PointerEvent, i: number) => {
    // on touch only the grip lifts, so the page still scrolls
    if (e.button || (e.pointerType === "touch" && !(e.target as Element).closest("[data-grip]"))) return;
    const rows = [...list.current!.children] as HTMLElement[];
    const row = rows[i];
    const y0 = e.clientY;
    let [to, x, tilt] = [i, e.clientX, 0];
    row.dataset.lifted = "true";
    row.style.transform = "scale(1.03)";
    if (!still) rows.forEach((r) => r !== row && (r.style.transition = "transform .25s var(--ease)"));

    const onMove = (ev: PointerEvent) => {
      const dy = ev.clientY - y0;
      tilt += ((ev.clientX - x) * 0.5 - tilt) * 0.3;
      x = ev.clientX;
      const turn = still ? 0 : Math.max(-4, Math.min(4, tilt + 1));
      row.style.transform = `translateY(${dy}px) scale(1.03) rotate(${turn}deg)`;
      to = Math.max(0, Math.min(rows.length - 1, i + Math.round(dy / PITCH)));
      rows.forEach((r, k) => {
        if (r === row) return;
        const gap = k > i && k <= to ? -PITCH : k < i && k >= to ? PITCH : 0;
        r.style.transform = gap ? `translateY(${gap}px)` : "";
      });
    };
    const drop = (ev: PointerEvent) => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", drop);
      window.removeEventListener("pointercancel", drop);
      rows.forEach((r) => {
        r.style.transition = "";
        r.style.transform = "";
      });
      delete row.dataset.lifted;
      if (ev.type === "pointerup") move(i, to);
    };
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", drop);
    window.addEventListener("pointercancel", drop);
  };

  return (
    <section className="grid items-start gap-12 lg:grid-cols-[1fr_1.1fr] lg:gap-[72px]">
      <div>
        <h2 className="display">What do you want from ACE?</h2>
        <p className="mt-5 max-w-[440px] text-muted-foreground">
          Drag what you care about most to the top. The button then opens an email to the club with your list filled in.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Button asChild size="lg">
            <a href={mailto(order)}>Email my list to ACE</a>
          </Button>
          {past && (
            <Button
              variant="outline"
              size="lg"
              onClick={() => {
                setOrder(past);
                setPast(null);
                setSaid("Back to your last order.");
              }}
            >
              Undo
            </Button>
          )}
        </div>
        <p aria-live="polite" className="mt-4 min-h-7 text-muted-foreground">{said}</p>
      </div>

      <ol ref={list} className="flex flex-col gap-2.5">
        {order.map((name, i) => (
          <li
            key={name}
            onPointerDown={(e) => lift(e, i)}
            className="relative flex h-[72px] cursor-grab select-none items-center gap-5 rounded-lg border border-line bg-surface pl-6 pr-2 text-xl font-semibold transition-[background-color,color,box-shadow] duration-150 data-[lifted]:z-10 data-[lifted]:cursor-grabbing data-[lifted]:bg-foreground data-[lifted]:text-background data-[lifted]:shadow-[0_24px_40px_-12px_rgba(247,243,234,0.2)]"
          >
            <span aria-hidden className="w-5 tabular-nums opacity-60">{i + 1}</span>
            <span className="flex-1">{name}</span>
            <button
              type="button"
              data-grip
              aria-label={`Move ${name}, number ${i + 1}. Use the up and down arrow keys`}
              onKeyDown={(e) => {
                const by = e.key === "ArrowUp" ? -1 : e.key === "ArrowDown" ? 1 : 0;
                if (!by) return;
                e.preventDefault();
                move(i, i + by);
              }}
              className="flex h-12 w-12 cursor-grab touch-none items-center justify-center rounded-md opacity-70"
            >
              <GripVertical aria-hidden size={22} />
            </button>
          </li>
        ))}
      </ol>
    </section>
  );
}
