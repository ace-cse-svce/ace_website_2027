import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import ExplodedTeams from "@/components/fx/ExplodedTeams";
import PeoplePanels from "@/components/fx/PeoplePanels";
import WeAreAce from "@/components/fx/WeAreAce";
import Seo from "@/components/Seo";
import SmartImage from "@/components/SmartImage";
import { Button } from "@/components/ui/button";
import { portrait, teams, type TeamName } from "@/data/teams";
import { useStill } from "@/lib/motion";
import { cn } from "@/lib/utils";

const TABS: [TeamName, string][] = [
  ["Core Team", "Core"],
  ["Executive Team", "Executive"],
  ["Web Team", "Web"],
  ["Design Team", "Design"],
  ["Content Team", "Content"],
  ["Marketing And Outreach Team", "Marketing"],
  ["Photography Team", "Photography"],
  ["Faculty Co-ordinator", "Faculty"],
];
/** How a group is named on the page. */
const TITLES: Record<TeamName, string> = {
  "Core Team": "Core team",
  "Executive Team": "Executive team",
  "Web Team": "Web team",
  "Design Team": "Design team",
  "Content Team": "Content team",
  "Marketing And Outreach Team": "Marketing and outreach team",
  "Photography Team": "Photography team",
  "Faculty Co-ordinator": "Faculty coordinators",
};
const COLOURS: Partial<Record<TeamName, string>> = {
  "Web Team": "bg-team-web",
  "Design Team": "bg-team-design",
  "Content Team": "bg-team-content",
  "Marketing And Outreach Team": "bg-team-marketing",
  "Photography Team": "bg-team-photo",
};

export default function TeamsPage() {
  const asked = useSearchParams()[0].get("team") as TeamName;
  const [group, setGroup] = useState<TeamName>(teams[asked] ? asked : "Core Team");
  const members = useRef<HTMLElement>(null);
  const tabs = useRef<HTMLDivElement>(null);
  const still = useStill();
  const people = teams[group];

  // on phones the row scrolls sideways: keep the chosen tab in view
  useEffect(() => {
    const row = tabs.current!;
    const tab = row.querySelector<HTMLElement>("[aria-pressed=true]")!;
    row.scrollTo({ left: tab.offsetLeft - (row.clientWidth - tab.offsetWidth) / 2 });
  }, [group]);

  const pick = (g: TeamName) => {
    setGroup(g);
    members.current?.scrollIntoView({ behavior: still ? "auto" : "smooth" });
  };

  return (
    <>
      <Seo title="Teams" description="Meet the students who run ACE: the core and executive teams, five working teams, and the faculty who guide them." />

      <section className="shell grid items-center gap-x-16 gap-y-2 overflow-x-clip pt-16 lg:grid-cols-[1fr_1.05fr] lg:pt-10">
        <div>
          <h1 className="display">Five teams, one club</h1>
          <p className="lede mt-5 max-w-[440px]">
            Together they plan, build and promote every event we run. Pick a team to meet its people.
          </p>
          <Button size="lg" className="mt-8" onClick={() => pick("Core Team")}>Meet the core team</Button>
        </div>
        <ExplodedTeams selected={group} onSelect={pick} />
      </section>

      <section ref={members} id="members" className="pb-20 pt-14 md:pb-28">
        <div className="shell">
          <div ref={tabs} role="group" aria-label="Choose a group" className="team-tabs">
            {TABS.map(([g, label]) => (
              <button key={g} type="button" aria-pressed={group === g} onClick={() => setGroup(g)}>{label}</button>
            ))}
          </div>
        </div>
        <div aria-live="polite" className="shell mt-10 flex flex-wrap items-center justify-between gap-x-8 gap-y-2">
          <h2 className="title flex items-center gap-4">
            {COLOURS[group] && <span aria-hidden className={`h-7 w-7 shrink-0 rounded-md ${COLOURS[group]}`} />}
            {TITLES[group]}
          </h2>
          <p className="text-muted-foreground">{people.length} {people.length === 1 ? "person" : "people"}</p>
        </div>

        {group === "Core Team" ? (
          <div className="shell mt-10">
            <PeoplePanels people={people} />
          </div>
        ) : (
          <ul key={group} className={cn("shell mt-10 grid grid-cols-2 gap-x-4 gap-y-9 animate-in fade-in duration-300 md:grid-cols-3", people.length > 4 ? "lg:grid-cols-5" : "lg:grid-cols-4")}>
            {people.map((m) => (
              <li key={m.name}>
                <SmartImage src={m.image} alt={m.name} sizes="(min-width: 1024px) 300px, (min-width: 768px) 32vw, 46vw" className="aspect-[4/5] rounded-lg" imgStyle={portrait(m)} />
                <h3 className="mt-3 text-lg font-semibold leading-snug [overflow-wrap:anywhere]">{m.name}</h3>
                <p className="text-base text-muted-foreground">{m.role}</p>
              </li>
            ))}
          </ul>
        )}
      </section>

      <WeAreAce />
    </>
  );
}
