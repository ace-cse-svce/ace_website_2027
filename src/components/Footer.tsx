import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { ArrowUp, Pause, Play } from "lucide-react";
import { EMAIL, INSTAGRAM, LINKEDIN, MAPS } from "@/data/contact";
import { navLinks } from "@/data/navLinks";
import { deviceIsStill, pauseMotion, useStill } from "@/lib/motion";

const link = "inline-flex min-h-11 items-center text-lg font-[550] text-foreground underline-offset-[6px] decoration-primary hover:underline";
const TEAMS = ["bg-team-web", "bg-team-design", "bg-team-content", "bg-team-marketing", "bg-team-photo"];

const Column = ({ title, children }: { title: string; children: ReactNode }) => (
  <div className="flex flex-col items-start">
    <h2 className="mb-2 text-base font-medium text-muted-foreground">{title}</h2>
    {children}
  </div>
);

export default function Footer() {
  const still = useStill();
  return (
    <footer>
      {/* the five teams, side by side */}
      <div aria-hidden className="flex h-1.5">
        {TEAMS.map((t) => <span key={t} className={`flex-1 ${t}`} />)}
      </div>
      <div className="shell pb-8 pt-14 md:pt-16">
        <div className="grid grid-cols-2 gap-x-8 gap-y-12 lg:grid-cols-[1.7fr_1fr_1fr_1.3fr]">
          <div className="col-span-2 flex items-start lg:col-span-1">
            <img src="/ace_mark.webp" alt="ACE logo" width={104} height={104} loading="lazy" className="-ml-2 -mt-2 h-[104px] w-[104px] invert" />
          </div>
          <nav aria-label="Footer" className="contents">
            <Column title="Explore">
              {navLinks.filter((l) => l.type === "link").map((l) => <Link key={l.name} to={l.href} className={link}>{l.name}</Link>)}
              <Link to="/join" className={link}>Join ACE</Link>
            </Column>
          </nav>
          <Column title="Follow">
            <a href={INSTAGRAM} target="_blank" rel="noopener noreferrer" className={link}>Instagram</a>
            <a href={LINKEDIN} target="_blank" rel="noopener noreferrer" className={link}>LinkedIn</a>
          </Column>
          <div className="col-span-2 sm:col-span-1">
            <Column title="Write or visit">
              <a href={`mailto:${EMAIL}`} className={link}>{EMAIL}</a>
              <a href={MAPS} target="_blank" rel="noopener noreferrer" className="group py-1.5 text-muted-foreground">
                <address className="max-w-[300px] not-italic underline-offset-4 decoration-primary group-hover:underline">
                  Sri Venkateswara College of Engineering, Pennalur, Sriperumbudur, Tamil Nadu 602117
                </address>
              </a>
            </Column>
          </div>
        </div>

        <p className="mt-12 text-[9.4vw] font-[600] leading-[0.98] tracking-[-0.055em] [text-wrap:balance] md:mt-14 md:text-[min(5.75vw,76px)]">
          Association of Computer Engineers
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-between gap-x-8 gap-y-2 border-t border-line pt-5 text-base text-muted-foreground">
          <p>© {new Date().getFullYear()} Association of Computer Engineers. All rights reserved.</p>
          {/* moving pictures that start by themselves need an off switch */}
          {!deviceIsStill() && (
            <button
              type="button"
              onClick={() => pauseMotion(!still)}
              className="inline-flex min-h-11 items-center gap-2 underline-offset-[6px] decoration-primary hover:text-foreground hover:underline md:ml-auto"
            >
              {still ? <Play aria-hidden size={16} /> : <Pause aria-hidden size={16} />} {still ? "Play animations" : "Pause animations"}
            </button>
          )}
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: still ? "auto" : "smooth" })}
            className="inline-flex min-h-11 items-center gap-2 font-[550] text-foreground underline-offset-[6px] decoration-primary hover:underline"
          >
            Back to top <ArrowUp aria-hidden size={18} />
          </button>
        </div>
      </div>
    </footer>
  );
}
