import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import DitherWord from "@/components/fx/DitherWord";
import EngravedMark from "@/components/fx/EngravedMark";
import { marks } from "@/components/fx/marks";
import { kinds } from "@/data/kinds";

/** Pick what you want to do: the mark is cut again, the word re-forms, and the button opens those events. */
export default function EventFinder() {
  const [kind, setKind] = useState(kinds[0]);
  const burst = useRef(() => {});
  const hit = useRef(0);

  return (
    <section className="relative overflow-clip pb-20 pt-16 md:pb-32 md:pt-24">
      <div aria-hidden className="hk-grid" />
      <div className="shell relative z-[1] flex flex-col items-start gap-6 md:items-center md:text-center">
        <h2 className="display">What do you want to do?</h2>
        <div role="group" aria-label="Kinds of event" className="flex w-full gap-1.5 rounded-lg bg-surface p-1.5 md:w-auto">
          {kinds.map((k) => (
            <button
              key={k.id}
              type="button"
              aria-pressed={k === kind}
              onClick={() => {
                hit.current = 1;
                setKind(k);
              }}
              className="min-h-11 flex-auto rounded-md px-2 font-semibold text-muted-foreground transition-colors duration-150 hover:text-foreground aria-pressed:bg-foreground aria-pressed:text-background md:px-7"
            >
              {k.word}
            </button>
          ))}
        </div>
      </div>
      <EngravedMark mark={marks[kind.id]} hit={hit} />
      <DitherWord word={kind.word.toUpperCase()} burst={burst} onBurst={() => (hit.current = 1)} className="hk-word block h-[clamp(120px,20vw,300px)] w-full cursor-crosshair" />
      <div className="shell relative mt-6 flex flex-wrap items-center justify-between gap-x-14 gap-y-7">
        <p aria-live="polite" className="min-h-[108px] max-w-[600px] text-lg md:min-h-0 md:text-xl md:leading-[1.45]">{kind.text}</p>
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
          <Button asChild size="lg">
            <Link to={`/events?category=${encodeURIComponent(kind.type)}#archive`}>
              See all {kind.count} {kind.plural} <ArrowUpRight aria-hidden />
            </Link>
          </Button>
          <Link to={kind.to} className="quiet-link">{kind.more}</Link>
        </div>
      </div>
    </section>
  );
}
