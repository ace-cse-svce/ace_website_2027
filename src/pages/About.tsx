import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import AsciiPhoto from "@/components/fx/AsciiPhoto";
import CordPath, { type Step } from "@/components/fx/CordPath";
import Emblem from "@/components/fx/Emblem";
import NumberMosaic from "@/components/fx/NumberMosaic";
import Seo from "@/components/Seo";

const path: Step[] = [
  { word: "Learn", text: "Start in a workshop or a guest lecture, and get your hands on new technology." },
  { word: "Build", text: "Turn an idea into something that works, with your team, at Hackerrupt." },
  { word: "Compete", text: "Take the stage at Tech Debate, Biz Prompt and Women Who Pitch." },
  { word: "Lead", text: "Join one of the five teams and help run the club. Students run ACE end to end." },
];

const facts = [
  ["Students in charge", "A core team, an executive team and five working teams plan and run each event, with faculty to guide them."],
  ["Known beyond SVCE", "Interrupt, our symposium, and Hackerrupt, our hackathon, have brought in students from other colleges."],
  ["All on record", "Every workshop, contest and talk we can trace since 2017 has its own page, with photos and winners where we have them."],
];

/** Who the club is, what it has done, and what a member's years in it look like. */
export default function AboutPage() {
  return (
    <div className="overflow-x-clip">
      <Seo
        title="About"
        description="ACE has been the student-run club of Computer Science at SVCE for over two decades. What it is, what it has done, and how members grow in it."
      />

      <Emblem>
        <h1 className="display">The cradle of innovation in the department</h1>
        <p className="lede mt-7 max-w-[480px]">
          For over two decades, ACE has connected classroom learning with real-world applications. Students run it end to end,
          with faculty guidance, through seminars, workshops, guest lectures, contests and community work.
        </p>
      </Emblem>

      <section className="shell pb-20 pt-8 md:pb-28">
        <h2 className="display mb-10">The people behind it</h2>
        <AsciiPhoto src="/gallery1.jpeg" alt="The ACE team of 2026-27 with faculty and guests" sizes="(min-width: 1280px) 1232px, 92vw" cell={innerWidth < 760 ? 5 : 9} className="aspect-[2.45] rounded" />
        <dl className="mt-8 grid gap-x-10 gap-y-7 md:mt-10 md:grid-cols-3">
          {facts.map(([name, text]) => (
            <div key={name} className="border-t border-line pt-4">
              <dt className="text-xl font-semibold">{name}</dt>
              <dd className="mt-1.5 text-muted-foreground">{text}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="shell pb-24 md:pb-32">
        <h2 className="display mb-10">ACE in numbers</h2>
        <NumberMosaic />
      </section>

      <section className="shell pb-24 md:pb-32">
        <h2 className="display max-w-[760px]">From your first workshop to leading the club</h2>
        <CordPath steps={path} />
        <Button asChild size="lg" className="relative mt-6 flex w-fit md:mx-auto md:mt-14">
          <Link to="/join">Join ACE</Link>
        </Button>
      </section>
    </div>
  );
}
