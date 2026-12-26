import { useDeferredValue, useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import EmptyState from "@/components/EmptyState";
import EventWall from "@/components/EventWall";
import EventFilterBar, { NO_FILTERS, readFilters, writeFilters, type Filters } from "@/components/EventFilterBar";
import YearPager from "@/components/YearPager";
import { academicYears, completedEvents, filterEvents, getEventsForYear, getSearchableEvents } from "@/data/completedEvents";

const isSearch = (f: Filters) => f.query.trim() !== "" || !!(f.type || f.month || f.academicYear);

const newestFirst = [...academicYears].reverse();

/** Search, filters, year tabs and the photo wall. Shared by Events and Gallery, which also lets you tick events. */
export default function EventArchive({ picked, onToggle }: { picked?: string[]; onToggle?: (slug: string) => void }) {
  const [params, setParams] = useSearchParams();
  const asked = params.get("year");
  const activeYear = asked && newestFirst.includes(asked) ? asked : newestFirst[0];

  // kept in the address, so Back returns to the same results and a search can be shared
  const typed = useMemo(() => readFilters(params), [params]);
  // the letter you type shows at once; the cards follow as soon as the phone has time
  const filters = useDeferredValue(typed);
  const setFilters = (f: Filters) => setParams((prev) => writeFilters(prev, f), { replace: true });
  const searching = isSearch(filters);

  const events = useMemo(
    () => (searching ? filterEvents(getSearchableEvents(), filters) : getEventsForYear(activeYear)),
    [searching, filters, activeYear],
  );

  const inside = searching ? 0 : completedEvents.filter((e) => e.academicYear === activeYear).length - events.length;

  const setYear = (year: string) =>
    setParams((prev) => {
      const next = new URLSearchParams(prev);
      next.set("year", year);
      return next;
    }, { replace: true });

  return (
    <>
      <EventFilterBar filters={typed} onChange={setFilters} active={isSearch(typed)} />
      {!searching && <YearPager years={newestFirst} activeYear={activeYear} onChange={setYear} />}
      <p aria-live="polite" className="mb-6 text-muted-foreground">
        {events.length} {events.length === 1 ? "event" : "events"} {searching ? "found" : `in ${activeYear}`}
        {inside > 0 && `, and ${inside} more held inside the symposium`}
      </p>
      {events.length > 0 ? (
        <div key={searching ? "search" : activeYear} className="animate-in fade-in duration-300">
          <EventWall events={events} picked={picked} onToggle={onToggle} />
        </div>
      ) : (
        <EmptyState
          title="No events match"
          action={<Button variant="outline" onClick={() => setFilters(NO_FILTERS)}>Show all events</Button>}
        >
          Search looks at event names only. Try a shorter word, or remove a filter.
        </EmptyState>
      )}
    </>
  );
}
