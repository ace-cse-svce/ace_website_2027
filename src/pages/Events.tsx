import { useRef } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import CalendarTile from "@/components/CalendarTile";
import EventArchive from "@/components/EventArchive";
import EngravedMark from "@/components/fx/EngravedMark";
import FlyingPoster from "@/components/fx/FlyingPoster";
import { marks } from "@/components/fx/marks";
import Odometer from "@/components/fx/Odometer";
import Seo from "@/components/Seo";
import { completedEvents } from "@/data/completedEvents";
import { INSTAGRAM } from "@/data/contact";
import { upcomingEvents, type UpcomingEvent } from "@/data/events";
import { assetUrl, photoSet } from "@/lib/assetUrl";

/** Leads the page until an event with a date is added to data/events.ts. */
function Hackerrupt27() {
  const hit = useRef(0);
  return (
    <section className="overflow-clip">
      <div className="shell grid items-center gap-x-14 gap-y-10 pb-20 pt-6 lg:grid-cols-[1fr_1.1fr] lg:pb-28">
        <div>
          <p className="font-semibold text-primary">Coming soon</p>
          <h2 className="mt-2 poster max-sm:text-[13.4vw]">Hackerrupt'27</h2>
          <p className="mt-5 max-w-[460px] text-lg md:text-xl leading-[1.45]">
            Our 24-hour hackathon returns. Bring a team, build a working idea with mentors beside you, and show it to the judges.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
            <Button asChild size="lg">
              <a href={INSTAGRAM} target="_blank" rel="noopener noreferrer">Follow for the date <ArrowUpRight aria-hidden /></a>
            </Button>
            <Link to="/events/completed/2023-24-hackerrupt-24" className="quiet-link">See Hackerrupt'24</Link>
          </div>
        </div>
        <div className="mark-box" onPointerDown={() => (hit.current = 1)}>
          <EngravedMark mark={marks.hackerrupt} hit={hit} />
        </div>
      </div>
    </section>
  );
}

function Feature({ event }: { event: UpcomingEvent }) {
  return (
    <section className="overflow-clip">
      <div className="shell grid items-center gap-x-14 gap-y-4 pb-20 pt-6 lg:grid-cols-[1fr_1.25fr] lg:pb-28">
        <div>
          <p className="font-semibold text-muted-foreground">Coming up, {event.when}</p>
          <h2 className="mt-2 poster">{event.title}</h2>
          <p className="mt-5 max-w-[440px] text-lg md:text-xl leading-[1.45]">{event.desc}</p>
          <Button asChild size="lg" className="mt-8">
            <Link to={event.link}>Open {event.title} <ArrowUpRight aria-hidden /></Link>
          </Button>
        </div>
        <div className="py-10 pl-[14%] pr-[2%]">
          <FlyingPoster className="aspect-[1.45] w-full">
            <img {...{ fetchpriority: "high" }} sizes="(min-width: 1024px) 640px, 72vw" srcSet={photoSet(event.image)} src={assetUrl(event.image)} alt={`${event.title} poster`} width={904} height={622} className="h-full w-full object-cover" />
          </FlyingPoster>
        </div>
      </div>
    </section>
  );
}

export default function EventsPage() {
  const next = upcomingEvents();

  return (
    <>
      <Seo
        title="Events"
        description="ACE's hackathons, symposiums, workshops, contests and guest lectures at SVCE, with a searchable archive going back to 2017."
      />
      <div className="shell pt-16 md:pt-20">
        <h1 className="display">Events</h1>
        <p className="lede mt-4 max-w-[560px]">
          Hackathons, symposiums, workshops, contests and guest lectures. Here is what's next, and everything on record.
        </p>
      </div>

      {next.map((e) => <Feature key={e.title} event={e} />)}
      {!next.length && <Hackerrupt27 />}

      <section id="archive" className="shell pb-24 md:pb-32">
        {!next.length && <div className="mb-24 md:mb-32"><CalendarTile /></div>}
        <div className="mb-10 flex flex-wrap items-end justify-between gap-x-10 gap-y-4">
          <h2 className="display">The archive</h2>
          <p className="flex items-end gap-3.5 text-lg font-semibold leading-tight">
            <Odometer value={completedEvents.length} className="text-[clamp(56px,6vw,84px)] font-[540] tracking-[-0.05em]" />
            <span className="max-w-[9em] pb-1.5 text-muted-foreground">events on record since 2017</span>
          </p>
        </div>
        <EventArchive />
      </section>
    </>
  );
}
