/**
 * Turns content plus the measured viewport into a page: where every large
 * heading, ASCII table, window and clickable row sits on the 15px line grid.
 */
import { Grid, K, LH, WIN_ASPECT, makeBlueprint, wrap } from "./ascii";
import { home, moreWork, nextProject, experienceRows, projectRows } from "@/content/site";
import { repoDisplayNames, skills, type Project } from "@/content/profile";
import type { Repo } from "./github";

export type Dim = {
  /** content column width in px (viewport minus the line-number gutter) */
  cw: number;
  /** content column height in px */
  chPx: number;
  cols: number;
  charW: number;
  mobile: boolean;
  tablet: boolean;
  /** medium and large type sizes in px */
  M: number;
  S: number;
  /** size of the giant name on the home page */
  S2: number;
  numCols: number;
  colChars: number;
  colPx: number;
  vhRows: number;
  /** width in px of `text` set in the heading face at `size` px */
  measure: (text: string, size: number) => number;
};

export type SansBlock = {
  id: string;
  lines: string[];
  /** top edge in px */
  top: number;
  size: number;
  left: number;
  width: number;
  align: "left" | "right";
  tone: "title" | "body" | "faded";
  /** scroll position at which the block starts to draw in */
  loadAt: number;
};

export type Band = {
  id: string;
  label: string;
  href: string;
  external?: boolean;
  /** opens a sidebar tab instead of navigating */
  action?: "profile" | "contact";
  top: number;
  height: number;
  /** present for inline links: a box over the text, not a full-width row */
  left?: number;
  width?: number;
  rowStart: number;
  rowEnd: number;
  /** project id whose preview opens on hover */
  previewId?: string;
  previewTop?: number;
};

export type WindowBlock = { id: string; projectId: string; top: number; left: number; width: number; height: number };

export type PageModel = {
  rows: number;
  grid: Grid;
  sans: SansBlock[];
  bands: Band[];
  windows: WindowBlock[];
};

export type GitHubSummary = { user: string; publicRepos: number; source: "live" | "snapshot"; repos: Repo[] };

const BASE = 0.8;

/* ───────────────────────── helpers ───────────────────────── */

function wrapPx(d: Dim, text: string, size: number, maxPx: number): string[] {
  const words = text.split(/\s+/);
  const out: string[] = [];
  let line = "";
  for (const w of words) {
    const next = line ? `${line} ${w}` : w;
    if (line && d.measure(next, size) > maxPx) {
      out.push(line);
      line = w;
    } else line = next;
  }
  if (line) out.push(line);
  return out;
}

type Ctx = {
  d: Dim;
  r: number;
  ops: ((g: Grid) => void)[];
  sans: SansBlock[];
  bands: Band[];
  windows: WindowBlock[];
  n: number;
};

const newCtx = (d: Dim): Ctx => ({ d, r: 4, ops: [], sans: [], bands: [], windows: [], n: 0 });

function addSans(
  c: Ctx,
  o: { id: string; lines: string[]; row: number; size: number; left: number; width: number; align: "left" | "right"; tone: SansBlock["tone"]; clear?: "union" | "lines" | "none" },
) {
  const { d } = c;
  const top = o.row * LH;
  c.sans.push({
    id: o.id,
    lines: o.lines,
    top,
    size: o.size,
    left: o.left,
    width: o.width,
    align: o.align,
    tone: o.tone,
    loadAt: Math.max(0, top - 0.9 * d.chPx),
  });
  if (o.clear === "none") return;
  const lh = o.size;
  const rect = (w: number) => {
    const x0 = o.align === "left" ? o.left : o.left + o.width - w;
    return { x0, x1: x0 + w };
  };
  const widths = o.lines.map((l) => d.measure(l, o.size));
  const unionW = Math.max(...widths);
  c.ops.push((g) => {
    const snap0 = (px: number) => Math.max(0, Math.floor((px / d.charW - 2) / d.colChars) * d.colChars);
    const snap1 = (px: number) => Math.ceil((px / d.charW + 2) / d.colChars) * d.colChars;
    if (o.clear === "lines") {
      o.lines.forEach((_, i) => {
        const { x0, x1 } = rect(widths[i]);
        g.clear(Math.floor((top + i * lh) / LH), Math.ceil((top + (i + 1) * lh) / LH) + 1, snap0(x0), snap1(x1));
      });
    } else {
      const { x1 } = rect(unionW);
      g.clear(Math.floor(top / LH), Math.ceil((top + o.lines.length * lh) / LH) + 1, snap0(o.align === "left" ? o.left : o.left + o.width - unionW), snap1(x1));
    }
  });
}

/* ───────────────────────── ASCII tables ───────────────────────── */

type Cell = { text: string; link?: { href: string; external?: boolean; previewId?: string; label?: string } };

type TableOpts = {
  x0: number;
  width: number;
  title?: string;
  /** a rule between this table and the previous one instead of a new title block */
  headers: string[];
  rows: Cell[][];
  /** the first body row gets the link band when true */
  bandRows?: boolean;
  /** put the title band above (default true) */
  closing?: "double" | "single";
};

/** Writes a table at row `r0` and returns the row after it. Bands are pushed for cells that link. */
function table(c: Ctx, r0: number, o: TableOpts): number {
  const { d } = c;
  const n = o.headers.length;
  const colW = Math.floor(o.width / n);
  const colX = (i: number) => o.x0 + i * colW;
  const innerW = (i: number) => (i === n - 1 ? o.width - colW * (n - 1) : colW) - 3;
  let r = r0;

  const rule = (row: number, ch: string) =>
    c.ops.push((g) => {
      g.fill(row, o.x0, o.x0 + o.width, ch, K.TR);
      for (let i = 0; i < n; i++) g.put(row, colX(i), "/", K.TR);
    });
  const fullRule = (row: number, ch: string) => c.ops.push((g) => g.fill(row, o.x0, o.x0 + o.width, ch, K.TR));
  const textRow = (row: number, cells: { lines: string[]; kind: number }[], height: number) =>
    c.ops.push((g) => {
      for (let h = 0; h < height; h++) g.fill(row + h, o.x0, o.x0 + o.width, " ", K.TB);
      cells.forEach((cell, i) => {
        for (let h = 0; h < height; h++) g.put(row + h, colX(i), "/", K.TB);
        cell.lines.forEach((ln, h) => g.put(row + h, colX(i) + 2, ln, cell.kind));
      });
    });

  if (o.title) {
    fullRule(r, "=");
    r++;
    const tr = r;
    c.ops.push((g) => {
      g.fill(tr, o.x0, o.x0 + o.width, " ", K.TB);
      g.put(tr, o.x0, "/ " + o.title!, K.TH);
    });
    r++;
    fullRule(r, "=");
    r++;
  }
  textRow(r, o.headers.map((h) => ({ lines: [h], kind: K.TB })), 1);
  r++;
  rule(r, "-");
  r++;

  o.rows.forEach((row, ri) => {
    const wrapped = row.map((cell, i) => wrap(cell.text, innerW(i)));
    const h = Math.max(...wrapped.map((w) => w.length));
    textRow(
      r,
      wrapped.map((lines, i) => ({ lines, kind: row[i].link ? K.TL : K.TB })),
      h,
    );
    row.forEach((cell, i) => {
      if (!cell.link) return;
      const id = `b${c.n++}`;
      if (o.bandRows) {
        c.bands.push({
          id,
          label: cell.link.label ?? cell.text,
          href: cell.link.href,
          external: cell.link.external,
          previewId: cell.link.previewId,
          top: (r - 1) * LH,
          height: (h + 2) * LH,
          previewTop: (r - 1) * LH + ((h + 2) * LH) / 2,
          rowStart: r - 1,
          rowEnd: r + h + 1,
        });
      } else {
        c.bands.push({
          id,
          label: cell.link.label ?? cell.text,
          href: cell.link.href,
          external: cell.link.external,
          top: r * LH,
          height: h * LH,
          left: (colX(i) + 2) * d.charW,
          width: Math.max(...wrapped[i].map((s) => s.length)) * d.charW,
          rowStart: r,
          rowEnd: r + h,
        });
      }
    });
    r += h;
    if (ri === o.rows.length - 1) fullRule(r, o.closing === "single" ? "-" : "=");
    else rule(r, "-");
    r++;
  });
  return r;
}

/** One block per row, for narrow screens: the first cell is a heading, the rest are indented lines. */
function stackedTable(c: Ctx, r0: number, o: { x0: number; width: number; title?: string; rows: Cell[][]; bandRows?: boolean }): number {
  let r = r0;
  const w = o.width;
  const full = (row: number, ch: string) => c.ops.push((g) => g.fill(row, o.x0, o.x0 + w, ch, K.TR));
  if (o.title) {
    full(r, "=");
    r++;
    const tr = r;
    c.ops.push((g) => {
      g.fill(tr, o.x0, o.x0 + w, " ", K.TB);
      g.put(tr, o.x0, "/ " + o.title!, K.TH);
    });
    r++;
    full(r, "=");
    r++;
  }
  o.rows.forEach((row, ri) => {
    const lines: { text: string; kind: number }[] = [];
    row.forEach((cell, i) => {
      const prefix = i === 0 ? "" : "  ";
      wrap(cell.text, w - 2 - prefix.length).forEach((t, k) => lines.push({ text: (i === 0 ? (k ? "  " : "") : prefix) + t, kind: i === 0 && cell.link ? K.TL : K.TB }));
    });
    const start = r;
    c.ops.push((g) => {
      lines.forEach((ln, h) => {
        g.fill(start + h, o.x0, o.x0 + w, " ", K.TB);
        g.put(start + h, o.x0 + 1, ln.text, ln.kind);
      });
    });
    const link = row[0].link;
    if (link) {
      c.bands.push({
        id: `b${c.n++}`,
        label: row[0].link?.label ?? row[0].text,
        href: link.href,
        external: link.external,
        previewId: link.previewId,
        top: (start - 1) * LH,
        height: (lines.length + 2) * LH,
        previewTop: (start - 1) * LH + ((lines.length + 2) * LH) / 2,
        rowStart: start - 1,
        rowEnd: start + lines.length + 1,
      });
    }
    r += lines.length;
    full(r, ri === o.rows.length - 1 ? "=" : "-");
    r++;
  });
  return r;
}

/* ───────────────────────── Home ───────────────────────── */

export function buildHome(d: Dim, seed: number, gh: GitHubSummary | null): PageModel {
  const c = newCtx(d);
  const sRows = d.S / LH;
  const mRows = d.M / LH;
  const gap = d.mobile ? 5 : 7;

  /* Title: two lines of medium type under the tab bar. */
  const titleRow = 4;
  addSans(c, { id: "title", lines: home.title, row: titleRow, size: d.M, left: Math.round(d.charW * 3), width: d.cw, align: "left", tone: "body", clear: "union" });
  c.r = titleRow + Math.ceil(home.title.length * mRows);

  /* Subtitle: giant, right aligned, its last line resting near the bottom of the first screen. */
  const subRows = Math.ceil((home.subtitle.length * d.S2) / LH);
  const subTop = Math.max(c.r + 3, d.vhRows - 2 - subRows);
  addSans(c, { id: "subtitle", lines: home.subtitle, row: subTop, size: d.S2, left: 0, width: d.cw - Math.round(d.charW * 2), align: "right", tone: "title", clear: "lines" });
  c.r = subTop + subRows + 4;

  /* Intro: medium type right aligned inside the left four columns. */
  const boxW = d.mobile ? d.cw : Math.round(d.colPx * (d.numCols - 2));
  const introRow = c.r;
  addSans(c, { id: "intro", lines: home.intro, row: introRow, size: d.M, left: 0, width: boxW, align: "right", tone: "body", clear: "union" });
  c.r = introRow + Math.ceil(home.intro.length * mRows) + 1;
  const btnRow = c.r;
  addSans(c, { id: "intro-button", lines: [home.introButton], row: btnRow, size: d.M, left: 0, width: boxW, align: "right", tone: "body", clear: "union" });
  c.bands.push({
    id: "profile",
    label: "View profile",
    href: "#profile",
    action: "profile",
    top: (btnRow - 1) * LH,
    height: Math.ceil(mRows + 2) * LH,
    rowStart: btnRow - 1,
    rowEnd: btnRow - 1 + Math.ceil(mRows + 2),
  });
  c.r = btnRow + Math.ceil(mRows) + 1;

  const tx0 = d.mobile ? 0 : d.tablet ? d.colChars : d.colChars * 2;
  const tw = d.cols - tx0;
  /** tables with four columns need room; below this each row becomes a short stack instead */
  const narrow = tw < 100;

  /** A giant heading whose baseline sits on the fourth row of the table below it. */
  const section = (id: string, heading: string, offsetCols: number, build: (T: number) => number) => {
    c.r += gap;
    const H = c.r;
    const T = H + Math.round(BASE * sRows) - Math.min(4, Math.max(1, Math.round(sRows * 0.25)));
    addSans(c, {
      id,
      lines: [heading],
      row: H,
      size: d.S,
      left: Math.round(d.charW * 3 + offsetCols * d.colPx),
      width: d.cw,
      align: "left",
      tone: "body",
      clear: "union",
    });
    c.r = Math.max(build(T), H + Math.ceil(sRows));
  };

  /* Skills: three columns of skill groups per table. */
  section("skills", home.skillsHeading, 0, (T) => {
    const per = d.mobile ? 2 : d.tablet ? 2 : 3;
    let r = T;
    for (let i = 0; i < skills.length; i += per) {
      const chunk = skills.slice(i, i + per);
      const depth = Math.max(...chunk.map((g) => g.items.length));
      const rows: Cell[][] = Array.from({ length: depth }, (_, k) => chunk.map((g) => ({ text: g.items[k]?.label ?? "" })));
      r = table(c, r, { x0: tx0, width: tw, title: i === 0 ? "TECHNICAL SKILLS" : undefined, headers: chunk.map((g) => g.name.toUpperCase()), rows, closing: "double" });
    }
    return r;
  });

  /* Projects. */
  section("projects", home.projectsHeading, d.mobile ? 0 : 1, (T) => {
    const rows: Cell[][] = projectRows.map((p) => [
      { text: `→ ${p.name}`, link: { href: `/project/${p.id}`, previewId: p.id, label: p.name } },
      { text: p.type },
      { text: p.stack },
      { text: p.status },
    ]);
    let r = narrow
      ? stackedTable(c, T, { x0: tx0, width: tw, title: "SELECTED PROJECTS", rows, bandRows: true })
      : table(c, T, { x0: tx0, width: tw, title: "SELECTED PROJECTS", headers: ["PROJECT", "TYPE", "STACK", "STATUS"], rows, bandRows: true });
    const more: Cell[][] = moreWork.map((w) => [{ text: `→ ${w.name}`, link: { href: w.href, external: true, label: `${w.name} on GitHub` } }, { text: w.type }, { text: w.stack }, { text: "Code on GitHub" }]);
    r = narrow
      ? stackedTable(c, r, { x0: tx0, width: tw, title: "ALSO BUILT", rows: more, bandRows: true })
      : table(c, r, { x0: tx0, width: tw, title: "ALSO BUILT", headers: ["PROJECT", "TYPE", "STACK", "STATUS"], rows: more, bandRows: true });
    return r;
  });

  /* Experience and education. */
  section("experience", home.experienceHeading, 0, (T) => {
    const rows: Cell[][] = experienceRows.map((e) => [{ text: e.role }, { text: e.org }, { text: e.period }, { text: e.detail }]);
    return narrow
      ? stackedTable(c, T, { x0: tx0, width: tw, title: "EXPERIENCE AND EDUCATION", rows })
      : table(c, T, { x0: tx0, width: tw, title: "EXPERIENCE AND EDUCATION", headers: ["ROLE", "ORGANISATION", "PERIOD", "DETAIL"], rows });
  });

  /* GitHub: live data, with a built-in snapshot as the fallback. */
  if (gh) {
    section("github", home.githubHeading, d.mobile ? 0 : 1, (T) => {
      const month = (iso: string) => new Intl.DateTimeFormat("en-US", { month: "short", year: "numeric", timeZone: "UTC" }).format(new Date(iso));
      const repos = gh.repos.filter((x) => x.name.toLowerCase() !== gh.user.toLowerCase()).slice(0, 6);
      const rows: Cell[][] = repos.map((x) => [
        { text: `→ ${prettyRepo(x.name)}`, link: { href: x.url, external: true, label: `${prettyRepo(x.name)} on GitHub` } },
        { text: x.language ?? "—" },
        { text: month(x.pushedAt) },
        { text: x.homepage ? "Live demo + code" : "Code" },
      ]);
      const title = `@${gh.user}: ${gh.publicRepos} PUBLIC REPOSITORIES${gh.source === "snapshot" ? " (SAVED COPY)" : ""}`;
      return narrow
        ? stackedTable(c, T, { x0: tx0, width: tw, title, rows, bandRows: true })
        : table(c, T, { x0: tx0, width: tw, title, headers: ["REPOSITORY", "LANGUAGE", "LAST PUSH", "LINKS"], rows, bandRows: true });
    });
  }

  /* Contact. */
  c.r += gap;
  const cLeft = d.mobile ? 0 : Math.round(d.colPx * 2);
  const cW = d.cw - cLeft;
  const topRow = c.r + 1;
  addSans(c, { id: "contact-top", lines: home.contactTop, row: topRow, size: d.M, left: cLeft, width: cW, align: "left", tone: "body", clear: "union" });
  const botRow = topRow + Math.ceil(home.contactTop.length * mRows) + 3;
  addSans(c, { id: "contact-bottom", lines: home.contactBottom, row: botRow, size: d.M, left: cLeft, width: cW, align: "left", tone: "body", clear: "union" });
  const cbRow = botRow + Math.ceil(home.contactBottom.length * mRows) + 3;
  addSans(c, { id: "contact-button", lines: [home.contactButton], row: cbRow, size: d.M, left: cLeft, width: cW, align: "left", tone: "body", clear: "union" });
  c.bands.push({
    id: "contact",
    label: "Contact",
    href: "#contact",
    action: "contact",
    top: (cbRow - 1) * LH,
    height: Math.ceil(mRows + 2) * LH,
    rowStart: cbRow - 1,
    rowEnd: cbRow - 1 + Math.ceil(mRows + 2),
  });
  c.r = cbRow + Math.ceil(mRows) + 12;

  return finish(c, seed);
}

function prettyRepo(n: string) {
  return repoDisplayNames[n] ?? n.replace(/-+$/, "").replace(/[-_]+/g, " ");
}

/* ───────────────────────── Project page ───────────────────────── */

const faded: Record<string, string[]> = {
  hiresense: ["Explainable", "hiring AI"],
  foodguard: ["Food image", "forensics"],
  claims: ["Claims risk", "engine"],
  edurag: ["Course", "assistant"],
  stylewriter: ["Style", "writer"],
  itmon: ["IT", "monitoring"],
};

export function buildProject(d: Dim, seed: number, project: Project): PageModel {
  const c = newCtx(d);
  const mRows = d.M / LH;

  /* Title. */
  const titleLines = wrapPx(d, project.name, d.M, d.cw - d.charW * 8);
  addSans(c, { id: "title", lines: titleLines, row: 4, size: d.M, left: Math.round(d.charW * 3), width: d.cw, align: "left", tone: "title", clear: "union" });
  c.r = 4 + Math.ceil(titleLines.length * mRows) + 2;

  /* Faded watermark words, right aligned, behind everything. */
  const wm = faded[project.id] ?? [project.name];
  const ws = Math.min(d.S, Math.floor(d.cw / 6 / 15) * 15 + 45);
  addSans(c, { id: "mark", lines: wm, row: c.r + 2, size: ws, left: 0, width: d.cw, align: "right", tone: "faded", clear: "none" });

  /* Window with the project's illustrated preview. */
  const winLeft = d.mobile ? Math.round(d.charW) : Math.round(d.colPx * 1.5);
  const winW = d.mobile ? d.cw - Math.round(d.charW * 2) : Math.round(d.colPx * 4);
  const winH = Math.round(winW * WIN_ASPECT) + 22;
  const winRow = c.r + 2;
  const winRows = Math.ceil(winH / LH);
  c.windows.push({ id: "win", projectId: project.id, top: winRow * LH, left: winLeft, width: winW, height: winH });
  c.ops.push((g) => g.clear(winRow - 1, winRow + winRows + 1, Math.floor(winLeft / d.charW) - 2, Math.ceil((winLeft + winW) / d.charW) + 2));
  c.r = winRow + winRows + 4;

  /* Text column on the left, facts on the right (stacked on narrow screens). */
  const c0 = d.mobile ? 1 : Math.round(d.colChars * 1.5);
  const textW = d.mobile ? d.cols - 2 : Math.round(d.colChars * 3) - 2;
  const m0 = d.mobile ? 1 : Math.round(d.colChars * 4.5);
  const mW = d.mobile ? d.cols - 2 : d.cols - m0 - 2;

  let r = c.r;
  const heading = (row: number, x: number, w: number, label: string) =>
    c.ops.push((g) => {
      g.put(row, x, `— ${label} `, K.DIM);
      g.fill(row, x + label.length + 3, x + w, "-", K.DIM);
    });
  const para = (row: number, x: number, w: number, text: string, kind: number = K.TX, indent = 3) => {
    const lines = wrap(text, w - indent);
    c.ops.push((g) => lines.forEach((ln, i) => g.put(row + i, x + indent, ln, kind)));
    return row + lines.length;
  };

  const leftStart = r;
  heading(r, c0, textW, "Overview");
  r = para(r + 1, c0, textW, project.summary) + 1;
  heading(r, c0, textW, "The problem");
  r = para(r + 1, c0, textW, project.problem) + 1;
  heading(r, c0, textW, "How it works");
  r++;
  for (const a of project.approach) {
    const lines = wrap(a, textW - 5);
    const start = r;
    c.ops.push((g) =>
      lines.forEach((ln, i) => {
        if (i === 0) g.put(start, c0 + 3, "·", K.DIM);
        g.put(start + i, c0 + 5, ln, K.TX);
      }),
    );
    r += lines.length + 1;
  }
  heading(r, c0, textW, "Technical notes");
  r++;
  for (const n of project.notes) {
    const start = r;
    c.ops.push((g) => g.put(start, c0 + 3, n.term, K.DIM));
    r++;
    r = para(r, c0, textW, n.detail, K.TX, 5) + 1;
  }
  heading(r, c0, textW, "Result");
  r = para(r + 1, c0, textW, project.outcome) + 1;
  if (project.metrics) {
    for (const m of project.metrics) {
      const lines = wrap(m.label, textW - 14);
      const start = r;
      c.ops.push((g) => {
        g.put(start, c0 + 3, m.value, K.LINK);
        lines.forEach((ln, i) => g.put(start + i, c0 + 12, ln, K.TX));
      });
      r += lines.length;
    }
    r++;
  }
  const leftEnd = r;

  /* Facts column. */
  let q = d.mobile ? leftEnd + 1 : leftStart;
  const fact = (label: string, value: string) => {
    const s = q;
    c.ops.push((g) => g.put(s, m0, label, K.DIM));
    const lines = wrap(value, mW);
    c.ops.push((g) => lines.forEach((ln, i) => g.put(s + 1 + i, m0, ln, K.TX)));
    q += lines.length + 2;
  };
  fact("Type", project.kind);
  fact("Stack", project.stack.join(", "));
  const linksRow = q;
  c.ops.push((g) => g.put(linksRow, m0, "Links", K.DIM));
  q++;
  if (project.links.length === 0) {
    const lines = wrap(project.linkNote ?? "", mW);
    const s = q;
    c.ops.push((g) => lines.forEach((ln, i) => g.put(s + i, m0, ln, K.TX)));
    q += lines.length;
  }
  for (const l of project.links) {
    const row = q;
    const text = `${l.label} ↗`;
    c.ops.push((g) => g.put(row, m0, text, K.LINK));
    c.bands.push({ id: `b${c.n++}`, label: `${l.label} (opens in a new tab)`, href: l.href, external: true, top: row * LH, height: LH, left: m0 * d.charW, width: text.length * d.charW, rowStart: row, rowEnd: row + 1 });
    q++;
  }
  q++;

  /* Empty the texture behind the text so it reads cleanly. */
  const textTop = leftStart - 1;
  if (d.mobile) c.ops.unshift((g) => g.clear(textTop, q + 1, 0, d.cols));
  else {
    c.ops.unshift((g) => g.clear(textTop, leftEnd + 1, c0 - 2, c0 + textW + 2));
    c.ops.unshift((g) => g.clear(textTop, q + 1, m0 - 2, d.cols));
  }

  r = Math.max(leftEnd, q) + 3;

  /* Navigation to the next project and back to the index. */
  const nx = nextProject(project.id);
  heading(r, c0, d.mobile ? textW : Math.round(d.colChars * 4.5) - c0 + mW, "Keep reading");
  const r1 = r + 2;
  const nextText = `→ Next project: ${nx.name}`;
  const backText = "← All projects";
  c.ops.push((g) => {
    g.put(r1, c0 + 3, nextText, K.LINK);
    g.put(r1 + 2, c0 + 3, backText, K.LINK);
  });
  c.bands.push(
    { id: `b${c.n++}`, label: `Next project: ${nx.name}`, href: `/project/${nx.id}`, top: r1 * LH, height: LH, left: (c0 + 3) * d.charW, width: nextText.length * d.charW, rowStart: r1, rowEnd: r1 + 1 },
    { id: `b${c.n++}`, label: "All projects", href: "/", top: (r1 + 2) * LH, height: LH, left: (c0 + 3) * d.charW, width: backText.length * d.charW, rowStart: r1 + 2, rowEnd: r1 + 3 },
  );
  c.ops.unshift((g) => g.clear(r - 1, r1 + 4, d.mobile ? 0 : c0 - 2, d.cols));
  c.r = r1 + 3 + 14;
  return finish(c, seed);
}

/* ───────────────────────── finishing ───────────────────────── */

function finish(c: Ctx, seed: number): PageModel {
  const { d } = c;
  const rows = Math.max(c.r, d.vhRows + 2);
  const grid = new Grid(rows, d.cols);
  grid.texture(makeBlueprint(seed, rows));
  for (const op of c.ops) op(grid);
  return { rows, grid, sans: c.sans, bands: c.bands, windows: c.windows };
}

