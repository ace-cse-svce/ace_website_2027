import { Navigate, useParams } from "react-router-dom";
import EventWall from "@/components/EventWall";
import EventFacts from "@/components/EventFacts";
import Seo from "@/components/Seo";
import { getEventBySlug, getEventsForYear, getInterruptSubEvents } from "@/data/completedEvents";

export default function CompletedEventDetail() {
  const { slug } = useParams<{ slug: string }>();
  const event = slug ? getEventBySlug(slug) : undefined;
  if (!event) return <Navigate to="/events" replace />;

  const symposium = event.isInterruptSubEvent && event.interruptYear;

  const symposiumEvents = symposium ? getInterruptSubEvents(symposium.replace("'", "")) : [];
  const siblings = symposium ? symposiumEvents : getEventsForYear(event.academicYear);
  const at = siblings.findIndex((e) => e.slug === event.slug);
  // the three that follow this one, going round at the end
  const more = [...siblings.slice(at + 1), ...siblings.slice(0, at)].slice(0, 3);

  return (
    <article>
      <Seo title={event.name} description={event.description} image={event.image ?? undefined} />
      <EventFacts
        event={event}
        backTo={symposium ? `/events/interrupt/${symposium.replace("'", "")}` : `/events?year=${event.academicYear}#archive`}
        backLabel={symposium ? `Interrupt${symposium}` : `Events in ${event.academicYear}`}
      >
        {event.requirements && (
          <section className="mt-12">
            <h2 className="text-2xl font-[560] tracking-[-0.03em]">Format and rules</h2>
            <p className="mt-3 max-w-[68ch] text-muted-foreground">{event.requirements}</p>
          </section>
        )}
        {event.winners.length > 0 && (
          <section className="mt-16">
            <h2 className="title">Winners</h2>
            <ul className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {event.winners.map((w, i) => (
                <li key={i} className="rounded-lg bg-surface p-5">
                  <p className="text-sm text-muted-foreground">{w.position}</p>
                  <p className="mt-1 text-xl font-semibold leading-snug">{w.name}</p>
                  {w.detail && <p className="mt-1.5 text-base leading-[1.5] text-muted-foreground">{w.detail}</p>}
                </li>
              ))}
            </ul>
          </section>
        )}
        {more.length > 0 && (
          <section className="mt-24">
            <h2 className="title">More {symposium ? `at Interrupt${symposium}` : `from ${event.academicYear}`}</h2>
            <div className="mt-8"><EventWall events={more} /></div>
          </section>
        )}
      </EventFacts>
    </article>
  );
}
