import { memo, useEffect, useRef, type CSSProperties } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, Check, Images } from "lucide-react";
import SmartImage from "@/components/SmartImage";
import { type CompletedEvent, getEventRoute, getInterruptSubEvents, getInterruptYearSuffix } from "@/data/completedEvents";
import shapes from "@/data/photoShapes.json";

/** This poster was saved squashed to 904 x 622. Drawn at the A4 shape it was designed for, it looks right again. */
const SQUASHED = "/events/completed/2024-25/2024-25-interrupt-25.jpg";
const shapeOf = (image: string) => (image === SQUASHED ? 0.707 : (shapes as Record<string, number>)[image] ?? 1.5);

/** "Symposium, 9 events inside" */
function kind(event: CompletedEvent) {
  const symposium = event.isInterruptSubEvent ? null : getInterruptYearSuffix(event);
  const inside = symposium ? getInterruptSubEvents(symposium).length : 0;
  return inside ? `${event.type}, ${inside} events inside` : event.type;
}

interface EventWallProps {
  events: CompletedEvent[];
  /** Slugs of the ticked events. */
  picked?: string[];
  /** Leave out for a wall without tick boxes. */
  onToggle?: (slug: string) => void;
}
interface ItemProps { event: CompletedEvent; picked: boolean; onToggle?: (slug: string) => void }

const Tick = ({ event, picked, onToggle, className }: ItemProps & { className: string }) =>
  onToggle && (
    <label className={`flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-md ${className}`}>
      <input type="checkbox" checked={picked} onChange={() => onToggle(event.slug)} aria-label={`Select ${event.name}`} className="peer sr-only" />
      <span className="flex h-7 w-7 items-center justify-center rounded-md border-2 border-foreground bg-black/70 text-transparent transition duration-150 peer-checked:bg-foreground peer-checked:text-background peer-focus-visible:outline peer-focus-visible:outline-[3px] peer-focus-visible:outline-offset-2 peer-focus-visible:outline-foreground">
        <Check aria-hidden size={18} strokeWidth={3} />
      </span>
    </label>
  );

const Album = ({ href }: { href?: string | null }) =>
  href ? (
    <a href={href} target="_blank" rel="noopener noreferrer" className="quiet-link">
      <Images aria-hidden size={18} /> View photos
    </a>
  ) : null;

function Tile(props: ItemProps) {
  const { event, picked, onToggle } = props;
  const shape = shapeOf(event.image!);
  return (
    <li className="wall-tile" style={{ "--shape": shape } as CSSProperties}>
      <Link to={getEventRoute(event)} className="group block rounded">
        <SmartImage
          src={event.image}
          alt=""
          sizes={`(min-width: 640px) ${Math.round(shape * 340)}px, min(72vw, ${Math.round(shape * 260)}px)`}
          className={`wall-frame rounded transition-shadow duration-150 ${picked ? "shadow-[0_0_0_3px_hsl(var(--foreground))]" : ""}`}
          imgClassName={`[transition:transform_.55s_var(--ease),opacity_.3s] group-hover:scale-[1.03] ${event.image === SQUASHED ? "object-fill" : ""}`}
        />
        <h3 className="mt-3.5 text-lg font-semibold leading-[1.25] tracking-[-0.02em]">
          <span className="underline decoration-transparent decoration-1 underline-offset-[5px] transition-colors duration-200 group-hover:decoration-primary">{event.name}</span>
        </h3>
        <p className="mt-1 text-base leading-[1.45] text-muted-foreground">
          <span className="line-clamp-2">{event.date ?? event.year}</span>
          {kind(event)}
        </p>
      </Link>
      <Tick {...props} className="absolute right-1 top-1" />
      {onToggle && <Album href={event.driveLink} />}
    </li>
  );
}

function Line(props: ItemProps) {
  const { event, onToggle } = props;
  return (
    <li className="flex items-center gap-3 border-t border-line transition-colors duration-200 hover:border-primary">
      <Link to={getEventRoute(event)} className="group grid min-w-0 flex-1 items-baseline gap-x-8 gap-y-1 py-5 md:grid-cols-[1fr_3fr_1.2fr]">
        <span className="text-base text-muted-foreground">{event.date ?? event.year}</span>
        <h3 className="text-[clamp(20px,2vw,28px)] font-[560] leading-[1.2] tracking-[-0.03em] transition-transform duration-500 [transition-timing-function:var(--ease)] [overflow-wrap:anywhere] group-hover:translate-x-2.5">{event.name}</h3>
        <span className="text-base text-muted-foreground">{kind(event)}</span>
      </Link>
      {onToggle && <Album href={event.driveLink} />}
      {onToggle ? <Tick {...props} className="" /> : <ArrowUpRight aria-hidden size={24} strokeWidth={1.5} className="shrink-0 text-muted-foreground" />}
    </li>
  );
}

/**
 * Events as a printed photo wall: every picture keeps its own shape, and each row is one height and fills the width.
 * Events without a photo follow as plain lines.
 */
export default memo(function EventWall({ events, picked = [], onToggle }: EventWallProps) {
  const wall = useRef<HTMLUListElement>(null);
  const item = (event: CompletedEvent) => ({ event, picked: picked.includes(event.slug), onToggle });
  const photos = events.filter((e) => e.image);
  const lines = events.filter((e) => !e.image);

  // a picture left alone in the last row stays about as high as the others
  useEffect(() => {
    if (!wall.current) return;
    const ro = new ResizeObserver(([{ target }]) => {
      const tiles = [...target.children] as HTMLElement[];
      const [last, before] = [tiles.at(-1)!, tiles.at(-2)];
      last.toggleAttribute("data-alone", !before || last.offsetTop > before.offsetTop);
    });
    ro.observe(wall.current);
    return () => ro.disconnect();
  }, [events]);

  return (
    <>
      {photos.length > 0 && <ul ref={wall} className="wall-rows">{photos.map((e) => <Tile key={e.slug} {...item(e)} />)}</ul>}
      {lines.length > 0 && (
        <>
          {photos.length > 0 && <p className="mb-4 mt-14 text-muted-foreground">Recorded without a photo</p>}
          <ul className="border-b border-line">{lines.map((e) => <Line key={e.slug} {...item(e)} />)}</ul>
        </>
      )}
    </>
  );
});
