export interface UpcomingEvent {
  title: string;
  /** The date in words. */
  when: string;
  desc: string;
  link: string;
  /** Poster in /public, as "/file.jpg". */
  image: string;
  /** When it ends. After this moment the event leaves the site by itself. */
  endsAt: Date;
}

/** Events that have been announced. Add one here and it leads the Events page and shows up in search. */
export const announcedEvents: UpcomingEvent[] = [];

/** Soonest first. */
export const upcomingEvents = (now = Date.now(), events = announcedEvents) =>
  events.filter((e) => e.endsAt.getTime() > now).sort((a, b) => +a.endsAt - +b.endsAt);
