import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import EventTypeBadge from "@/components/EventTypeBadge";
import SmartImage from "@/components/SmartImage";
import type { CompletedEvent } from "@/data/completedEvents";

interface EventFactsProps { event: CompletedEvent; backTo: string; backLabel: string; children?: ReactNode }

/** Top of a past event's page: name, recorded facts, photo, description. Shared by event pages and Interrupt hubs. */
export default function EventFacts({ event, backTo, backLabel, children }: EventFactsProps) {
  const facts = [
    ["Date", event.date ?? "Date not recorded"],
    ["Venue", event.venue],
    ["Participation", event.participants],
    ["Prizes", event.prizes],
  ].filter(([, v]) => v);

  return (
    <div className="shell pb-24 pt-8 md:pb-32">
      <Link to={backTo} className="quiet-link"><ArrowLeft aria-hidden size={18} /> {backLabel}</Link>
      <div className="mt-8"><EventTypeBadge type={event.type} /></div>
      <h1 className="mt-3 max-w-[20ch] display [overflow-wrap:anywhere]">
        {event.name}
      </h1>
      <div className={`mt-10 grid items-start gap-x-14 gap-y-10 ${event.image ? "lg:grid-cols-[1.35fr_1fr]" : ""}`}>
        {/* many archive pictures are posters, so show them whole */}
        {event.image && (
          <SmartImage src={event.image} alt={`${event.name}, from the event record`} sizes="(min-width: 1024px) 760px, 72vw" first className="aspect-[4/3] rounded-lg" imgClassName="object-contain" />
        )}
        <dl className={event.image ? "" : "grid gap-x-14 sm:grid-cols-2"}>
          {facts.map(([k, v]) => (
            <div key={k} className="border-t border-line py-4">
              <dt className="text-sm text-muted-foreground">{k}</dt>
              <dd className="mt-0.5 font-semibold leading-[1.45] [overflow-wrap:anywhere]">{v}</dd>
            </div>
          ))}
        </dl>
      </div>
      <p className="mt-12 max-w-[68ch] whitespace-pre-line text-lg leading-[1.6]">{event.description}</p>
      {children}
    </div>
  );
}
