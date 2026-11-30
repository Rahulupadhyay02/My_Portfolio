/**
 * The ASCII page: a character grid where every line is 15px tall, a generated
 * "blueprint" texture fills the background, and rectangles are cleared out for
 * large type and tables are written on top.
 */

export const LH = 15;

/** Height of a project window's body relative to its width, and the width its content is laid out at. */
export const WIN_ASPECT = 0.46;
export const WIN_LOGICAL_W = 720;

/** What a cell is. Decides its colour and whether it hides what is behind it. */
export const K = {
  /** blueprint texture */
  BP: 0,
  /** plain text */
  TX: 1,
  /** accent text (links) */
  LINK: 2,
  /** secondary text */
  DIM: 3,
  /** table text, with a solid background that hides the headings behind it */
  TB: 4,
  /** table link, bold accent, solid background */
  TL: 5,
  /** table rule, dim, solid background */
  TR: 6,
  /** table title, bold, solid background */
  TH: 7,
} as const;

export function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const pick = <T,>(rng: () => number, xs: readonly T[]) => xs[Math.floor(rng() * xs.length)];

const STEPS = [4, 5, 5, 6, 8, 10, 16, 24, 33, 34, 40, 48] as const;
const TYPES = [
  "empty", "empty", "empty", "empty", "empty", "empty",
  "dash", "dash", "dash",
  "eq", "eq",
  "plus", "star",
  "mixed", "mixed",
  "slashrow",
  "dash", "eq",
  "blank", "blank", "blank",
] as const;
type RowType = (typeof TYPES)[number];
const FILL: Record<string, string> = { dash: "-", eq: "=", plus: "+", star: "*", empty: " ", slash: "/" };

function makeBounds(rng: () => number, maxC: number) {
  const b = [0];
  let p = 0;
  while (p < maxC) {
    p += pick(rng, STEPS);
    b.push(p);
  }
  return b;
}

/**
 * Generates the blueprint rows (cells divided by "/" that are filled with
 * dashes, equals, plusses, stars or left empty). Deterministic for a seed, and
 * independent of the visible width, so resizing never reshuffles the texture.
 */
export function makeBlueprint(seed: number, rows: number, maxC = 280): string[] {
  const rng = mulberry32(seed);
  const out: string[] = [];
  let bounds = makeBounds(rng, maxC);
  let left = 3 + Math.floor(rng() * 8);
  let type: RowType = pick(rng, TYPES);
  for (let r = 0; r < rows; r++) {
    if (left-- <= 0) {
      if (rng() < 0.65) bounds = makeBounds(rng, maxC);
      left = 3 + Math.floor(rng() * 10);
    }
    if (rng() < (type === "slashrow" ? 0.9 : 0.5)) type = pick(rng, TYPES);
    if (type === "blank") {
      out.push("");
      continue;
    }
    const endIdx = rng() < 0.18 ? bounds.length - 1 : 1 + Math.floor(rng() * Math.min(bounds.length - 1, 7));
    const end = Math.min(bounds[endIdx], maxC);
    let line = "";
    if (type === "slashrow") {
      line = "/".repeat(end);
    } else {
      for (let j = 0; j < endIdx && bounds[j] < end; j++) {
        const s = bounds[j];
        const e = Math.min(bounds[j + 1], end);
        const t = type === "mixed" ? pick(rng, ["dash", "eq", "plus", "star", "empty"] as const) : type;
        line += "/" + FILL[t].repeat(Math.max(0, e - s - 1));
      }
      line += "/";
    }
    out.push(line);
  }
  return out;
}

export class Grid {
  readonly ch: string[];
  readonly kd: Uint8Array;
  constructor(
    readonly rows: number,
    readonly cols: number,
  ) {
    this.ch = new Array(rows * cols).fill(" ");
    this.kd = new Uint8Array(rows * cols);
  }

  /** Lays the blueprint texture across the whole grid. */
  texture(bp: string[]) {
    for (let r = 0; r < this.rows; r++) {
      const line = bp[r] ?? "";
      const n = Math.min(line.length, this.cols);
      for (let c = 0; c < n; c++) this.ch[r * this.cols + c] = line[c];
    }
  }

  /** Empties a rectangle: rows [r0, r1), columns [c0, c1). */
  clear(r0: number, r1: number, c0: number, c1: number) {
    for (let r = Math.max(0, r0); r < Math.min(this.rows, r1); r++)
      for (let c = Math.max(0, c0); c < Math.min(this.cols, c1); c++) {
        this.ch[r * this.cols + c] = " ";
        this.kd[r * this.cols + c] = K.BP;
      }
  }

  put(r: number, c: number, text: string, kind: number) {
    if (r < 0 || r >= this.rows) return;
    for (let i = 0; i < text.length; i++) {
      const cc = c + i;
      if (cc < 0 || cc >= this.cols) continue;
      this.ch[r * this.cols + cc] = text[i];
      this.kd[r * this.cols + cc] = kind;
    }
  }

  /** Fills columns [c0, c1) of a row with one character and kind. */
  fill(r: number, c0: number, c1: number, char: string, kind: number) {
    if (r < 0 || r >= this.rows) return;
    for (let c = Math.max(0, c0); c < Math.min(this.cols, c1); c++) {
      this.ch[r * this.cols + c] = char;
      this.kd[r * this.cols + c] = kind;
    }
  }

  line(r: number): string {
    const base = r * this.cols;
    let html = "";
    let run = "";
    let kind = -1;
    const flush = () => {
      if (!run) return;
      html += wrapKind(kind, esc(run));
      run = "";
    };
    // Trim trailing blueprint spaces; text and table cells keep theirs.
    let end = this.cols;
    while (end > 0 && this.ch[base + end - 1] === " " && this.kd[base + end - 1] === K.BP) end--;
    for (let c = 0; c < end; c++) {
      const k = this.kd[base + c];
      if (k !== kind) {
        flush();
        kind = k;
      }
      run += this.ch[base + c];
    }
    flush();
    return html;
  }
}

const TAGS: Record<number, string> = { 0: "i", 2: "b", 3: "u", 4: "s", 5: "mark", 6: "small", 7: "strong" };
function wrapKind(kind: number, s: string) {
  const t = TAGS[kind];
  return t ? `<${t}>${s}</${t}>` : s;
}

export function esc(s: string) {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

/** Greedy word wrap that also breaks words longer than the width. */
export function wrap(text: string, width: number): string[] {
  const w = Math.max(4, width);
  const out: string[] = [];
  for (const para of text.split("\n")) {
    let line = "";
    for (let word of para.split(/\s+/).filter(Boolean)) {
      while (word.length > w) {
        if (line) {
          out.push(line);
          line = "";
        }
        out.push(word.slice(0, w - 1) + "-");
        word = word.slice(w - 1);
      }
      if (!line) line = word;
      else if (line.length + 1 + word.length <= w) line += " " + word;
      else {
        out.push(line);
        line = word;
      }
    }
    out.push(line);
  }
  return out;
}
