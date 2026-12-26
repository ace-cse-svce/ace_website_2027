import type { CSSProperties, ReactNode } from "react";
import { Link } from "react-router-dom";
import type { TeamName } from "@/data/teams";
import "./home.css";

const QUOTE = "M0 58C0 22 20 2 54 0V24C40 27 33 35 32 46H54V100H0Z";
const CODE: [number, number, number, string][] = [
  [34, 74, 150, "#A9C2FF"], [60, 102, 96, "#F0D6A0"], [60, 130, 190, "#6F97FF"],
  [86, 158, 120, "#A9C2FF"], [60, 186, 70, "#F0D6A0"], [34, 214, 44, "#A9C2FF"],
];

function Tile({ kind, team, title, text, box, at, children }: { kind: string; team?: TeamName; title: string; text: string; box: string; at: CSSProperties; children: ReactNode }) {
  return (
    <Link to={team ? `/teams?team=${encodeURIComponent(team)}#members` : "/join"} className={`kit-tile kit-${kind}`}>
      <h3>{title}</h3>
      <p>{text}</p>
      <svg aria-hidden viewBox={box} style={at} overflow="visible">{children}</svg>
    </Link>
  );
}

/** What each of the five teams makes, drawn as a small moving picture of the work itself. */
export default function TeamTiles() {
  return (
    <div className="kit">
      <Tile kind="web" team="Web Team" title="Web" text="Websites and event pages" box="0 0 340 260" at={{ right: 0, bottom: 0, width: "86%" }}>
        <path d="M0 12A12 12 0 0 1 12 0H340V260H0Z" fill="#0A1D5E" />
        <g fill="#5C86FF"><circle cx="26" cy="24" r="6" /><circle cx="46" cy="24" r="6" /><circle cx="66" cy="24" r="6" /></g>
        <path d="M0 47H340" stroke="#1B41B4" strokeWidth="2" />
        {CODE.map(([x, y, w, fill], i) => (
          <rect key={y} className="kit-line" x={x} y={y} width={w} height="10" rx="5" fill={fill} style={{ animationDelay: `${i * 0.28}s` }} />
        ))}
        <rect className="kit-caret" x="88" y="208" width="5" height="22" fill="#F7F3EA" />
      </Tile>

      <Tile kind="content" team="Content Team" title="Content" text="Captions, write-ups and event stories" box="0 0 250 160" at={{ right: 24, bottom: 24, width: "40%" }}>
        <g fill="#5A3A06">
          <g className="kit-open"><path d={QUOTE} /><path d={QUOTE} transform="translate(62 0)" /></g>
          <g className="kit-close"><path d={QUOTE} transform="translate(188 160) rotate(180)" /><path d={QUOTE} transform="translate(250 160) rotate(180)" /></g>
        </g>
      </Tile>

      <Tile kind="marketing" team="Marketing And Outreach Team" title="Marketing" text="Getting every event noticed" box="0 0 260 190" at={{ left: 20, bottom: 22, width: "calc(100% - 40px)" }}>
        <g transform="rotate(-14 80 110)">
          <path d="M14 88A12 12 0 0 1 26 76H64L128 34V166L64 124H26A12 12 0 0 1 14 112ZM38 124H66L76 168A8 8 0 0 1 68 178H54A8 8 0 0 1 46 171Z" fill="#053B2C" />
          <rect x="134" y="26" width="16" height="148" rx="8" fill="#C9F7E6" />
        </g>
        <g fill="none" stroke="#053B2C" strokeWidth="11" strokeLinecap="round">
          {["M172 58A44 44 0 0 1 180 108", "M196 40A78 78 0 0 1 208 118", "M220 22A112 112 0 0 1 236 128"].map((d, i) => (
            <path key={d} className="kit-wave" d={d} style={{ animationDelay: `${i * 0.3}s` }} />
          ))}
        </g>
      </Tile>

      <Tile kind="design" team="Design Team" title="Design" text="Posters, event branding and visuals" box="0 0 346 290" at={{ left: 0, bottom: 0, width: "100%" }}>
        <path d="M46 250C150 250 150 70 300 70H346V290H-600V250Z" fill="#4E0F31" />
        <path d="M46 250H150M300 70H172" stroke="#FFB9D8" strokeWidth="2" />
        <path d="M46 250C150 250 150 70 300 70" fill="none" stroke="#FFD9E9" strokeWidth="4" />
        <g fill="#FFD9E9">
          <rect x="37" y="241" width="18" height="18" rx="4" /><rect x="291" y="61" width="18" height="18" rx="4" />
          <circle cx="150" cy="250" r="8" /><circle cx="172" cy="70" r="8" />
        </g>
        <circle className="kit-dot" r="13" fill="#F0D6A0" />
      </Tile>

      <div aria-hidden className="kit-tile kit-logo">
        <img src="/ace_mark.webp" alt="" width={66} height={66} loading="lazy" className="h-[66px] w-[66px]" />
      </div>

      <Tile kind="photo" team="Photography Team" title="Photography" text="Every event, on record" box="0 0 250 190" at={{ right: 24, bottom: 24, width: "57%" }}>
        <clipPath id="kit-photo"><rect x="14" y="14" width="222" height="162" /></clipPath>
        <g clipPath="url(#kit-photo)">
          <rect x="14" y="14" width="222" height="162" fill="#FFC9B4" />
          <circle className="kit-sun" cx="98" cy="72" r="22" fill="#CE4038" />
          <path d="M14 128C54 100 76 104 104 124C136 146 160 70 196 70C216 70 228 84 236 94V176H14Z" fill="#8E1B26" />
          <path d="M14 154C60 136 104 160 146 152C184 144 210 132 236 138V176H14Z" fill="#4A0A10" />
        </g>
        <path className="kit-frame" d="M0 34V0H34M216 0H250V34M250 156V190H216M34 190H0V156" fill="none" stroke="#FFF0EA" strokeWidth="4" />
      </Tile>

      <Tile kind="join" title="Find your place" text="Tell us what you want from ACE" box="0 0 100 100" at={{ right: 30, bottom: 28, width: 84 }}>
        <path className="kit-go" d="M12 88L84 16M26 14H86V74" fill="none" stroke="#E8C58A" strokeWidth="7" />
      </Tile>
    </div>
  );
}
