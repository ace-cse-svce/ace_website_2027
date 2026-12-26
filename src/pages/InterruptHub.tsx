import { Navigate, useParams } from "react-router-dom";
import EventWall from "@/components/EventWall";
import EventFacts from "@/components/EventFacts";
import Seo from "@/components/Seo";
import { getInterruptSubEvents, getInterruptSymposium } from "@/data/completedEvents";

export default function InterruptHub() {
  const { year } = useParams<{ year: string }>();
  const symposium = year ? getInterruptSymposium(year) : undefined;
  if (!year || !symposium) return <Navigate to="/events" replace />;
  const events = getInterruptSubEvents(year);

  return (
    <article>
      <Seo title={symposium.name} description={symposium.description} image={symposium.image ?? undefined} />
      <EventFacts event={symposium} backTo={`/events?year=${symposium.academicYear}#archive`} backLabel={`Events in ${symposium.academicYear}`}>
        {events.length > 0 && (
          <section className="mt-24">
            <h2 className="title">{events.length} events at {symposium.name}</h2>
            <div className="mt-8"><EventWall events={events} /></div>
          </section>
        )}
      </EventFacts>
    </article>
  );
}
