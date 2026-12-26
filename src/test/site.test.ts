import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { academicYears, completedEvents, extractMonth, getEventBySlug, getEventRoute, getInterruptSubEvents } from "@/data/completedEvents";
import { upcomingEvents, type UpcomingEvent } from "@/data/events";
import { figures } from "@/data/figures";
import { kinds } from "@/data/kinds";
import shapes from "@/data/photoShapes.json";
import { teams } from "@/data/teams";
import { years } from "@/data/years";
import { NO_FILTERS, readFilters, writeFilters } from "@/components/EventFilterBar";
import { moveItem } from "@/lib/utils";

describe("moveItem", () => {
  it("moves up and down, and moving back undoes it", () => {
    const list = ["a", "b", "c", "d"];
    expect(moveItem(list, 3, 0)).toEqual(["d", "a", "b", "c"]);
    expect(moveItem(list, 0, 2)).toEqual(["b", "c", "a", "d"]);
    expect(moveItem(moveItem(list, 3, 1), 1, 3)).toEqual(list);
    expect(list).toEqual(["a", "b", "c", "d"]);
  });
});

it("the year wheel matches the archive", () => {
  const routes = completedEvents.map(getEventRoute);
  expect(years.map((y) => [y.name, y.count])).toEqual(academicYears.map((y) => [y, completedEvents.filter((e) => e.academicYear === y).length]));
  for (const y of years) {
    expect(completedEvents.map((e) => e.image)).toContain(y.photo);
    for (const [, to] of y.events) expect(routes).toContain(to);
  }
});

it("reads the month from a date in words or numbers", () => {
  expect([extractMonth("19th March 2025"), extractMonth("30/12/2023"), extractMonth("soon"), extractMonth(null)]).toEqual(["March", "December", null, null]);
});

it("the event finder's counts and links match the archive", () => {
  const routes = completedEvents.map(getEventRoute);
  for (const k of kinds) {
    expect([k.word, completedEvents.filter((e) => e.type === k.type).length]).toEqual([k.word, k.count]);
    expect(routes).toContain(k.to);
  }
});

describe("announced events", () => {
  const event = (title: string, endsAt: string) => ({ title, endsAt: new Date(endsAt) }) as UpcomingEvent;
  const events = [event("late", "2030-03-01"), event("old", "2020-01-01"), event("soon", "2030-01-01"), event("last", "2025-01-01")];
  const now = +new Date("2026-01-01");

  it("lists upcoming events soonest first", () => {
    expect(upcomingEvents(now, events).map((e) => e.title)).toEqual(["soon", "late"]);
  });
  it("drops an event at the moment it ends", () => {
    const end = +events[0].endsAt;
    expect(upcomingEvents(end - 1, [events[0]])).toHaveLength(1);
    expect(upcomingEvents(end, [events[0]])).toHaveLength(0);
  });
});

it("archive filters survive a trip through the address, and unknown values are ignored", () => {
  const filters = { query: "c++ & tech", type: "Quiz", month: null, academicYear: "2023-24" };
  const params = writeFilters(new URLSearchParams("year=2019-20"), filters);
  expect(readFilters(new URLSearchParams(params.toString()))).toEqual(filters);
  expect(writeFilters(params, NO_FILTERS).toString()).toBe("year=2019-20");
  expect(readFilters(new URLSearchParams("category=nope&in=1999"))).toEqual(NO_FILTERS);
});

it("about page figures match the archive", () => {
  const turnout = (slug: string) => {
    const event = getEventBySlug(slug)!;
    return [Number(event.participants!.match(/\d+/)![0]), getEventRoute(event)];
  };
  expect(figures.slice(1).map((f) => [f.value, f.to])).toEqual([
    turnout("2024-25-tech-debate"),
    [getInterruptSubEvents("25").length, "/events/interrupt/25"],
    turnout("2024-25-biz-prompt"),
  ]);
});

// When this fails, run: npm run photos:small
it("every photo has up-to-date small copies", () => {
  const made: Record<string, string> = JSON.parse(readFileSync("scripts/small-photos.json", "utf8"));
  const gallery = [...readFileSync("src/pages/Gallery.tsx", "utf8").matchAll(/src: "(\/[^"]+)"/g)].map((m) => m[1]);
  const photos = [...completedEvents.map((e) => e.image), ...Object.values(teams).flat().map((m) => m.image), ...gallery].filter(Boolean) as string[];
  expect(photos.length).toBeGreaterThan(100);
  const stale = [...new Set(photos)].filter(
    (p) =>
      made[p] !== createHash("md5").update(readFileSync(`public${p}`)).digest("hex") ||
      ![480, 960].every((width) => existsSync(`public/small${p}.${width}.webp`)),
  );
  expect(stale).toEqual([]);
  // the photo wall and the gallery strip are laid out by these
  const drawn = [...completedEvents.map((e) => e.image), ...gallery].filter(Boolean) as string[];
  expect(drawn.filter((p) => !(p in shapes))).toEqual([]);
});

// When this fails, add the URLs it names to public/sitemap.xml.
it("the sitemap lists every event page", () => {
  const sitemap = readFileSync("public/sitemap.xml", "utf8");
  const missing = completedEvents.map(getEventRoute).filter((route) => !sitemap.includes(`https://www.acesvce.in${route}<`));
  expect(missing).toEqual([]);
});
