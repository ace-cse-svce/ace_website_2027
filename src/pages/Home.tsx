import { useState } from "react";
import { Link } from "react-router-dom";
import Contact from "@/components/Contact";
import EventFinder from "@/components/EventFinder";
import EventAccordion, { type AccordionEvent } from "@/components/fx/EventAccordion";
import HeroScene from "@/components/fx/HeroScene";
import LogoReveal from "@/components/fx/LogoReveal";
import Sunrise from "@/components/fx/Sunrise";
import TeamTiles from "@/components/fx/TeamTiles";
import WordWall from "@/components/fx/WordWall";
import Seo from "@/components/Seo";
import YearWheel from "@/components/YearWheel";
import { shouldRevealLogo } from "@/lib/motion";

const PAST = "/events/completed/2024-25/2024-25-";
const highlights: AccordionEvent[] = [
  {
    name: "Women Who Pitch",
    when: "Competition, March 2025",
    text: "A Women's Day stage for business and tech ideas. Teams drew a topic at random, then had three to five minutes to pitch it.",
    image: `${PAST}women-who-pitch.jpg`,
    alt: "Two students at the microphone, pitching from their notes",
    position: "50% 25%",
    to: "/events/completed/2024-25-women-who-pitch",
  },
  {
    name: "Gauntlet Quest",
    when: "Technical event, March 2025",
    text: "A coding contest played for Infinity Stones, ending in a final round of real company challenges.",
    image: `${PAST}gauntlet-quest.jpg`,
    alt: "A team of two working through a problem on paper",
    position: "50% 30%",
    to: "/events/completed/2024-25-gauntlet-quest",
  },
  {
    name: "AR VR Workshop",
    when: "Workshop, March 2024",
    text: "A hands-on day with Unreal Engine, led by a certified instructor: how AR and VR work, then building with them.",
    image: "/events/completed/2023-24/2023-24-ar-vr-workshop.jpg",
    alt: "A student in a VR headset, guided by a volunteer",
    position: "50% 30%",
    to: "/events/completed/2023-24-ar-vr-workshop",
  },
  {
    name: "Tech Debate",
    when: "Competition, November 2024",
    text: "Twelve teams argued AI ethics, ChatGPT in education and autonomous vehicles, round by round to a final.",
    image: `${PAST}tech-debate.jpg`,
    alt: "Two teams seated on stage facing each other during the debate",
    to: "/events/completed/2024-25-tech-debate",
  },
  {
    name: "How Hackers Actually Hack",
    when: "Guest lecture, September 2024",
    text: "Sriram Kesavan of TG Cyberlabs-Secufra Labs on real-world attack methods, at the ACE inauguration.",
    image: `${PAST}inauguration-of-ace-guest-lecture-on-cyber-security-how-hackers-actually-hack.jpg`,
    alt: "Chief guest and faculty on stage at the ACE inauguration",
    to: "/events/completed/2024-25-inauguration-of-ace-guest-lecture-on-cyber-security-how-hackers-actually-hack",
  },
];

export default function Home() {
  const [revealing, setRevealing] = useState(shouldRevealLogo);

  return (
    <div className="overflow-x-clip">
      <Seo
        title="Association of Computer Engineers, SVCE | ACE"
        description="ACE is the student-run club of Computer Science at Sri Venkateswara College of Engineering: workshops, hackathons, symposiums and guest lectures."
        structuredData={{
          "@context": "https://schema.org",
          "@type": "Organization",
          name: "Association of Computer Engineers",
          alternateName: "ACE",
          url: "https://www.acesvce.in",
          logo: "https://www.acesvce.in/ace_logo.png",
          email: "ace@svce.ac.in",
          sameAs: ["https://www.instagram.com/acesvce/", "https://www.linkedin.com/company/ace-svce/"],
        }}
      />
      <RevealOnce show={revealing} onDone={() => setRevealing(false)} />

      <HeroScene waiting={revealing} />

      {/* the painted sunrise ends in black; this is the sentence that follows it. "#about" keeps old links working */}
      <WordWall />
      <section id="about" className="shell py-16 md:py-24">
        <p className="display">
          For over two decades, students have run ACE end to end: workshops, hackathons, symposiums and guest lectures.
        </p>
        <Link to="/about" className="quiet-link mt-7 md:mt-9">Read our story</Link>
      </section>

      <YearWheel />

      <section className="shell py-24 md:py-32">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-x-8 gap-y-3">
          <h2 className="display">What we've run so far</h2>
          <Link to="/events#archive" className="quiet-link">See the full archive</Link>
        </div>
        <EventAccordion events={highlights} />
      </section>

      <EventFinder />

      <section className="shell py-24 md:py-32">
        <h2 className="display mb-10">What each team makes</h2>
        <TeamTiles />
      </section>

      <Contact />

      <Sunrise lines={["Innovating today,", "leading tomorrow."]} />
    </div>
  );
}

/** Keeps the reveal mounted while it fades, then drops it. */
function RevealOnce({ show, onDone }: { show: boolean; onDone: () => void }) {
  const [mounted, setMounted] = useState(show);
  if (!mounted) return null;
  return (
    <div onTransitionEnd={() => setMounted(false)}>
      <LogoReveal onDone={onDone} />
    </div>
  );
}
