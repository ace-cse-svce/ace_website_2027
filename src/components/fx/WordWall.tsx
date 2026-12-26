import type { ReactNode } from "react";
import "./home.css";

const TEAMS = ["web", "design", "content", "marketing", "photo"];
const Word = ({ children }: { children: string }) => <span className="wall-word">{children}</span>;
const Art = ({ className = "", background, children }: { className?: string; background?: string; children: ReactNode }) => (
  <span aria-hidden className={`wall-art ${className}`} style={{ background }}>{children}</span>
);
const Rays = () => <path d="M47 4h6v34h-6zM47 62h6v34h-6zM4 47h34v6h-34zM62 47h34v6h-34z" />;

/** One sentence, set as large as the screen allows, with moving shapes in the gaps. */
export default function WordWall() {
  return (
    <h2 className="wall" aria-label="Turning students into skilled engineers">
      <span className="wall-row">
        <Word>Turning</Word>
        <Art background="linear-gradient(150deg, #A23A74, #4A1240)">
          <svg viewBox="0 0 100 100" className="h-[0.74em] w-[0.74em]">
            <g className="wall-star" fill="#F0D6A0"><Rays /><g transform="rotate(45 50 50)"><Rays /></g></g>
          </svg>
        </Art>
        <Word>students</Word>
      </span>
      <span className="wall-row">
        <Word>into</Word>
        <Art className="wall-grid">
          {TEAMS.map((t, i) => (
            <span key={t} className="wall-pill" style={{ background: `hsl(var(--team-${t}))`, animationDelay: `${i * 0.3 - 3}s` }} />
          ))}
        </Art>
        <Word>skilled</Word>
      </span>
      <span className="wall-row">
        <Word>engineers</Word>
        <Art background="linear-gradient(150deg, #158062, #07382F)">
          <svg viewBox="0 0 100 100" className="h-[0.7em] w-[0.7em] overflow-visible">
            <path className="wall-arrow" fill="none" stroke="#F0D6A0" strokeWidth="6" d="M16 84L78 22M28 18H82V72" />
          </svg>
        </Art>
      </span>
    </h2>
  );
}
