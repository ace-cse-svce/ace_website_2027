export type Pt = [number, number];
type Rgb = [number, number, number];

/** A mark is two pieces, each a clockwise outline in a 104 by 110 box, and the metal they are cut from. */
export interface Mark {
  pieces: Pt[][];
  /** Darkest, middle and brightest side of the bevel. */
  metal: [Rgb, Rgb, Rgb];
  /** The flat face, and the dim and bright ends of the light that crosses it. */
  face: string;
  band: [string, string];
}

const mirror = (piece: Pt[]) => piece.map(([x, y]): Pt => [104 - x, y]).reverse();
const bracket: Pt[] = [[0, 55], [20, 2], [50, 2], [30, 55], [50, 108], [20, 108]];
const page: Pt[] = [[0, 8], [50, 24], [50, 108], [0, 92]];
const arrow: Pt[] = [[0, 56], [50, 2], [50, 108], [22, 108], [22, 56]];
const quote: Pt[] = [[0, 12], [49, 12], [49, 60], [30, 102], [2, 102], [18, 62], [0, 62]];
/** Left half of Hackerrupt's split H; the right half is the same shape turned half a circle. */
const half: Pt[] = [[0, 12], [12, 0], [34, 0], [34, 42], [54, 42], [42, 66], [34, 66], [34, 110], [12, 110], [0, 98]];

export const marks = {
  build: { pieces: [bracket, mirror(bracket)], metal: [[116, 10, 24], [226, 40, 42], [255, 158, 118]], face: "#1C0508", band: ["#9C1522", "#FF5F50"] },
  hackerrupt: { pieces: [half, half.map(([x, y]): Pt => [104 - x, 110 - y])], metal: [[116, 10, 24], [226, 40, 42], [255, 158, 118]], face: "#1C0508", band: ["#9C1522", "#FF5F50"] },
  learn: { pieces: [page, mirror(page)], metal: [[14, 34, 122], [44, 96, 235], [176, 208, 255]], face: "#050B22", band: ["#1D44B8", "#86ACFF"] },
  compete: { pieces: [arrow, mirror(arrow)], metal: [[104, 66, 10], [226, 162, 52], [255, 234, 178]], face: "#1A1003", band: ["#966619", "#FFD682"] },
  listen: { pieces: [quote, quote.map(([x, y]): Pt => [x + 55, y])], metal: [[8, 78, 57], [30, 160, 122], [184, 246, 218]], face: "#04170F", band: ["#136E53", "#66E3BA"] },
} satisfies Record<string, Mark>;
