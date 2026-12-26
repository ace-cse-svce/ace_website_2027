import { useEffect, useRef, useState, type CSSProperties } from "react";
import { ChevronLeft, ChevronRight, Maximize2 } from "lucide-react";
import SmartImage from "@/components/SmartImage";
import shapes from "@/data/photoShapes.json";
import { clamp01, useStill } from "@/lib/motion";
import "./fx.css";

interface FilmStripProps {
  label: string;
  photos: { src: string; alt: string }[];
  /** How wide the pictures are drawn, as an <img sizes> value. */
  sizes: string;
  /** Called with the photo that is now in the middle. */
  onFront: (index: number) => void;
  /** Called when the middle photo is opened. */
  onOpen: (index: number) => void;
}

const shapeOf = (src: string) => (shapes as Record<string, number>)[src] ?? 1.5;

/** Photos in one row, none of them cropped: one height on wide screens, one width on phones. Scrolls like any page: swipe, trackpad, drag, arrows. */
export default function FilmStrip({ label, photos, sizes, onFront, onOpen }: FilmStripProps) {
  const strip = useRef<HTMLDivElement>(null);
  const line = useRef<HTMLSpanElement>(null);
  const [front, setFront] = useState(0);
  const heading = useRef<number | null>(null); // where a button press is taking the strip, so quick presses add up
  const dragged = useRef(false);
  const still = useStill();

  /** The photo under the middle of the strip, and how far along the strip is. */
  const read = () => {
    const el = strip.current!;
    const middle = el.scrollLeft + el.clientWidth / 2;
    const cards = [...el.children] as HTMLElement[];
    const i = cards.findIndex((c) => middle < c.offsetLeft + c.offsetWidth + 8);
    setFront(i < 0 ? cards.length - 1 : i);
    line.current!.style.transform = `translateX(${clamp01(el.scrollLeft / Math.max(1, el.scrollWidth - el.clientWidth)) * (photos.length - 1) * 100}%)`;
  };

  useEffect(() => onFront(front), [front, onFront]);
  useEffect(() => {
    const ro = new ResizeObserver(read);
    ro.observe(strip.current!);
    return () => ro.disconnect();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const show = (i: number) => {
    const el = strip.current!;
    const to = Math.max(0, Math.min(photos.length - 1, i));
    const card = el.children[to] as HTMLElement;
    const room = el.clientWidth - card.offsetWidth;
    heading.current = to;
    // a photo wider than the screen starts at its left edge, so you can swipe across it
    el.scrollTo({ left: card.offsetLeft - (room > 0 ? room / 2 : 24), behavior: still ? "auto" : "smooth" });
  };
  const step = (by: number) => show((heading.current ?? front) + by);

  const onPointerDown = (e: React.PointerEvent) => {
    heading.current = null;
    dragged.current = false;
    if (e.pointerType !== "mouse" || e.button) return; // fingers and trackpads scroll by themselves
    const el = strip.current!;
    const [x0, from, was] = [e.clientX, el.scrollLeft, front];
    const move = (ev: PointerEvent) => {
      if (Math.abs(ev.clientX - x0) > 5) dragged.current = true;
      if (!dragged.current) return;
      el.style.scrollSnapType = "none";
      el.scrollLeft = from - (ev.clientX - x0);
    };
    const up = (ev: PointerEvent) => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
      if (!dragged.current) return;
      setTimeout(() => (dragged.current = false)); // after the click that ends a drag
      const by = ev.clientX - x0;
      show(was + (Math.abs(by) > 60 ? -Math.sign(by) : 0));
      setTimeout(() => (el.style.scrollSnapType = ""), still ? 0 : 700); // snapping back on earlier would cut the glide short
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);
  };

  return (
    <div
      role="group"
      aria-roledescription="carousel"
      aria-label={label}
      onKeyDown={(e) => {
        const by = e.key === "ArrowLeft" ? -1 : e.key === "ArrowRight" ? 1 : 0;
        if (!by) return;
        e.preventDefault();
        step(by);
      }}
    >
      <div
        ref={strip}
        tabIndex={0}
        role="group"
        aria-label={`${label}, use the arrow keys`}
        className="film scrollbar-hide"
        style={{ "--widest": Math.max(...photos.map((p) => shapeOf(p.src))) } as CSSProperties}
        onScroll={read}
        onPointerDown={onPointerDown}
        onWheel={() => (heading.current = null)}
      >
        {photos.map((p, i) => (
          <div
            key={p.src}
            data-card={i}
            data-front={i === front || undefined}
            className="film-photo"
            style={{ "--shape": shapeOf(p.src) } as CSSProperties}
            onClick={() => !dragged.current && (i === front ? onOpen(i) : show(i))}
          >
            <SmartImage src={p.src} alt={p.alt} sizes={sizes} eager first={!i} className="h-full" />
          </div>
        ))}
      </div>
      <div className="shell mt-7 flex flex-wrap items-center justify-between gap-x-8 gap-y-4">
        <div>
          <p aria-live="polite" className="title">{photos[front].alt}</p>
          <button type="button" onClick={() => onOpen(front)} className="quiet-link mt-1">
            <Maximize2 aria-hidden size={16} /> View full size
          </button>
        </div>
        <div className="flex items-center gap-3">
          <button type="button" className="icon-btn" aria-label="Previous" disabled={front === 0} onClick={() => step(-1)}>
            <ChevronLeft aria-hidden size={22} />
          </button>
          <button type="button" className="icon-btn" aria-label="Next" disabled={front === photos.length - 1} onClick={() => step(1)}>
            <ChevronRight aria-hidden size={22} />
          </button>
        </div>
        <span aria-hidden className="block h-0.5 w-full overflow-hidden bg-line">
          <span ref={line} className="block h-full bg-primary" style={{ width: `${100 / photos.length}%` }} />
        </span>
      </div>
    </div>
  );
}
