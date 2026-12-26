import { useEffect, useRef, useState, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, Check, Copy } from "lucide-react";
import { toast } from "sonner";
import { EMAIL, INSTAGRAM, LINKEDIN, MAPS } from "@/data/contact";
import { teams } from "@/data/teams";
import "@/components/fx/home.css";

const leads = teams["Core Team"].filter((m) => /president/i.test(m.role));

const Row = ({ label, href, children }: { label: string; href: string; children: ReactNode }) => {
  const inside = (
    <>
      <span className="text-base text-muted-foreground md:text-lg">{label}</span>
      <span className="reach-text">{children}</span>
      <ArrowUpRight aria-hidden strokeWidth={1.5} className="reach-arrow" />
    </>
  );
  return (
    <li>
      {href.startsWith("/") ? <Link to={href} className="reach">{inside}</Link> : <a href={href} target="_blank" rel="noopener noreferrer" className="reach">{inside}</a>}
    </li>
  );
};

/** The address is the design: as wide as the page, and a click copies it. Everything else is a plain line under it. */
export default function Contact() {
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>();
  useEffect(() => () => clearTimeout(timer.current), []);

  const copy = () =>
    navigator.clipboard.writeText(EMAIL).then(
      () => {
        setCopied(true);
        clearTimeout(timer.current);
        timer.current = setTimeout(() => setCopied(false), 2400);
      },
      () => toast.error(`Your browser blocked copying. The address is ${EMAIL}`),
    );

  const Icon = copied ? Check : Copy;
  return (
    <section id="contact" className="shell py-24 md:py-32">
      <h2 className="display">Come and find us</h2>

      <div className="mail">
        <button type="button" onClick={copy} data-copied={copied || undefined} aria-label={`Copy ${EMAIL}`} className="mail-address">
          <span>{EMAIL}</span>
        </button>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-x-8">
        <p aria-live="polite" className="inline-flex min-h-11 items-center gap-2 text-muted-foreground">
          <Icon aria-hidden size={18} className={copied ? "text-primary" : ""} /> {copied ? "Copied" : "Click the address to copy it"}
        </p>
        <a href={`mailto:${EMAIL}`} className="quiet-link">Write an email</a>
      </div>

      <ul className="mt-14 border-b border-line md:mt-20">
        <Row label="Instagram" href={INSTAGRAM}>@acesvce</Row>
        <Row label="LinkedIn" href={LINKEDIN}>ace-svce</Row>
        <Row label="Visit" href={MAPS}>
          Sri Venkateswara College of Engineering
          <span className="reach-note">Pennalur, Sriperumbudur, Tamil Nadu 602117</span>
        </Row>
        <Row label="Ask" href="/teams#members">
          {leads.map((m) => m.name).join(", ")}
          <span className="reach-note">President and Vice Presidents</span>
        </Row>
      </ul>
    </section>
  );
}
