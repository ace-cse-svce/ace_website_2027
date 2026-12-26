import type { CSSProperties, PointerEvent, ReactNode } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import Odometer from "@/components/fx/Odometer";
import { figures } from "@/data/figures";
import "./home.css";

/** Lines every 50 units, running well past the drawing so they always reach the tile's edges. */
const GRID = Array.from({ length: 31 }, (_, i) => `M${i * 50 - 500} -500V700M-500 ${i * 50 - 500}H1000`).join("");

function Stat({ i, area, from, to, ink = "#F7F3EA", children }: { i: number; area: string; from: string; to: string; ink?: string; children?: ReactNode }) {
  const f = figures[i];
  return (
    <Link to={f.to} className="mos-tile" style={{ gridArea: area, background: `linear-gradient(150deg, ${from}, ${to})`, color: ink }}>
      {children ?? <ArrowUpRight aria-hidden strokeWidth={1.75} className="mos-go" />}
      <Odometer value={f.value} suffix={f.suffix} className="mos-num relative" />
      <span className="mos-label relative">{f.label}</span>
    </Link>
  );
}

function Art({ area, from, to, box, fit = "xMidYMid meet", inset = 0, children }: { area: string; from: string; to: string; box: string; fit?: string; inset?: number; children: ReactNode }) {
  return (
    <div aria-hidden className="mos-tile" style={{ gridArea: area, background: `linear-gradient(165deg, ${from}, ${to})` }}>
      <svg viewBox={box} preserveAspectRatio={fit} overflow="visible" className="mos-art" style={{ "--in": `${inset}px` } as CSSProperties}>
        {children}
      </svg>
    </div>
  );
}

/** Tells every tile where the pointer is, so one soft light crosses the whole wall. */
const shine = (e: PointerEvent<HTMLElement>) => {
  const tiles = [...e.currentTarget.children] as HTMLElement[];
  const boxes = tiles.map((t) => t.getBoundingClientRect());
  tiles.forEach((t, i) => {
    t.style.setProperty("--x", `${e.clientX - boxes[i].left}px`);
    t.style.setProperty("--y", `${e.clientY - boxes[i].top}px`);
  });
};

/** Effect 10. Club figures set in a wall of slowly moving shapes. */
export default function NumberMosaic() {
  return (
    <div className="mos" onPointerMove={shine}>
      {/* two ways up from the same start */}
      <Art area="a" from="#C74784" to="#7A1F50" box="0 0 220 380" inset={24}>
        <path fill="#4E0F31" fillOpacity="0.55" d="M-400 330H20C20 200 200 260 200 130H620V1200H-400Z" />
        <g stroke="#FFD9E9" strokeOpacity="0.55" strokeWidth="1.5"><path d="M20 330V214M200 130V246" /></g>
        <g fill="none" strokeWidth="4.5" strokeLinecap="round">
          <path d="M20 330C80 330 60 40 200 40" stroke="#F0C46A" />
          <path d="M20 330C20 200 200 260 200 130" stroke="#FFF3E4" />
        </g>
        <g fill="#FFF3E4">
          <circle cx="20" cy="208" r="6" /><circle cx="200" cy="252" r="6" />
          <rect x="10" y="320" width="20" height="20" rx="5" /><rect x="190" y="120" width="20" height="20" rx="5" />
          <rect x="190" y="30" width="20" height="20" rx="5" fill="#F0C46A" />
        </g>
        <g stroke="#7A1F50" strokeWidth="3">
          <circle className="mos-bead" r="8" fill="#F0C46A" style={{ offsetPath: 'path("M20 330C80 330 60 40 200 40")', animationDelay: "-5s" }} />
          <circle className="mos-bead" r="8" fill="#FFF3E4" style={{ offsetPath: 'path("M20 330C20 200 200 260 200 130")' }} />
        </g>
      </Art>

      <Stat i={0} area="b" from="#F3DCA8" to="#B07F3C" ink="#241603">
        <svg aria-hidden viewBox="0 0 200 200" className="mos-rings" fill="none" stroke="#241603" strokeWidth="2.2">
          {[90, 76, 62, 48, 34].map((r) => <circle key={r} className="mos-ring" cx="100" cy="100" r={r} style={{ animationDelay: `${-r / 20}s` }} />)}
          <path className="mos-hand" d="M100 4V38" strokeWidth="7" />
        </svg>
      </Stat>

      <Art area="c" from="#1C3FAE" to="#0B1C5C" box="0 0 208 200" fit="none" inset={24}>
        {Array.from({ length: 9 }, (_, i) => (
          <rect key={i} className="mos-bar" x={10 + i * 22} y="20" width="4" height="160" rx="2" fill="#F0D6A0" style={{ animationDelay: `${i * 0.7 - 6}s` }} />
        ))}
      </Art>

      <Stat i={1} area="d" from="#B5343A" to="#5E0F24" />
      <Stat i={2} area="e" from="#2450CE" to="#11277A" />
      <Stat i={3} area="f" from="#158062" to="#07382F" />

      {/* three plain shapes on one grid, touching edge to edge */}
      <Art area="g" from="#FBF6EA" to="#E9DDC4" box="0 0 500 200">
        <path stroke="#241603" strokeOpacity="0.1" d={GRID} />
        <g className="mos-half"><circle cx="100" cy="100" r="50" fill="#2250D2" /><path fill="#11277A" d="M100 50A50 50 0 0 1 100 150Z" /></g>
        <rect x="150" y="50" width="200" height="100" rx="50" fill="#CE4038" />
        <circle className="mos-knob" cx="200" cy="100" r="34" fill="#FBF6EA" />
        <path d="M350 50H450V100A50 50 0 0 1 350 100Z" fill="#1E9C77" />
        <circle className="mos-drop" cx="400" cy="84" r="18" fill="#F0C46A" />
      </Art>

      <Art area="h" from="#A23A74" to="#4A1240" box="0 0 200 200" fit="xMidYMid slice">
        <g className="mos-quarter">
          <path fill="#F0D6A0" d="M100 100V20A80 80 0 0 1 180 100ZM100 100V180A80 80 0 0 1 20 100Z" />
          <path fill="#350A30" d="M100 100H180A80 80 0 0 1 100 180ZM100 100H20A80 80 0 0 1 100 20Z" />
        </g>
      </Art>
    </div>
  );
}
