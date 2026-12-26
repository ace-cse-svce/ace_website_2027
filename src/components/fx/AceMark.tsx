/** Laurel branch traced from the club logo: stem nodes, then for each gap a round bud and a square bud. */
const NODES = [[215, 251, 17], [167, 345, 15], [135, 437, 15], [126, 535, 15], [134, 633, 15], [158, 728, 15], [201, 819, 15], [261, 898, 15], [336, 964, 15], [421, 1016, 15], [510, 1053, 10]];
const BUDS = [
  ["M182 318L162 294L175 268", "M182 312H217L230 287"],
  ["M142 405L121 387L131 358", "M142 402L178 399L187 373"],
  ["M127 503L99 487L103 459", "M127 497L158 487L161 459"],
  ["M130 602L101 591L100 563", "M130 594L157 579L156 550"],
  ["M147 700L119 694L113 666", "M147 690L174 673L167 645"],
  ["M187 792H155L144 765", "M183 784L204 759L192 734"],
  ["M240 876L213 881L194 857", "M238 866L252 838L235 815"],
  ["M308 943L285 957L262 937", "M306 938L315 909L294 888"],
  ["M389 1002L367 1018L341 1001", "M387 994L390 965L367 949"],
  ["M480 1045L461 1065L432 1053", "M474 1040L474 1007L448 997"],
];
const tip = (d: string) => d.match(/[\d.]+/g)!.slice(-2).map(Number);
const ticks = (from: number, to: number, step: number, y1: number, y2: number) =>
  Array.from({ length: Math.round((to - from) / step) + 1 }, (_, i) => `M${(from + i * step).toFixed(0)} ${y1}V${y2}`).join("");

const Laurel = () => (
  <g strokeWidth="9">
    <path d={`M${NODES.map(([x, y]) => `${x} ${y}`).join("L")}`} />
    {BUDS.flat().map((d) => <path key={d} d={d} strokeWidth="7" />)}
    <g data-fill stroke="none" fill="currentColor">
      {NODES.map(([x, y, r]) => <circle key={y} cx={x} cy={y} r={r} />)}
      {BUDS.map(([round, square]) => {
        const [a, b] = [tip(round), tip(square)];
        return (
          <g key={round}>
            <circle cx={a[0]} cy={a[1]} r="11" />
            <rect x={b[0] - 10} y={b[1] - 10} width="20" height="20" transform={`rotate(25 ${b[0]} ${b[1]})`} />
          </g>
        );
      })}
    </g>
  </g>
);

/** The box the mark is drawn in; the ring is centred on (590, 563) with a radius of about 380. */
export const MARK_BOX = "80 150 1020 930";

/** The real club logo, traced to strokes. Tone 0 is the ring and bars, 1 the laurel, 2 the letters. */
export default function AceMark() {
  return (
    <>
      <g data-tone="0">
        <ellipse data-ring cx="590" cy="563" rx="377" ry="382" strokeWidth="43" />
        <path d="M280 323H898M280 802H898" strokeWidth="42" />
        <path d="M270 405H912M270 722H912" strokeWidth="6" />
        <path d={ticks(323, 858, 38.2, 344, 405) + ticks(323, 855, 38, 722, 782)} strokeWidth="5" />
      </g>
      <g data-tone="2">
        <path d="M353 650L377 592H466L490 650M384 575L422 480L460 575Z" strokeWidth="9" />
        <path d="M671 535A76 84 0 1 0 672 595" strokeWidth="9" />
        <path d="M822 481H725V557H798M798 573H725V650H822" strokeWidth="9" />
        <g data-fill stroke="none" fill="currentColor">
          <circle cx="290" cy="562" r="22" />
          <circle cx="887" cy="562" r="22" />
        </g>
      </g>
      <g data-tone="1">
        <Laurel />
        <g transform="matrix(-1 0 0 1 1180 0)"><Laurel /></g>
      </g>
    </>
  );
}
