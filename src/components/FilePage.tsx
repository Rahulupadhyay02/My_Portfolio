"use client";

import Link from "next/link";
import { memo, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { LH, WIN_ASPECT } from "@/lib/ascii";
import { buildHome, buildProject, type Band, type Dim, type GitHubSummary, type PageModel, type SansBlock } from "@/lib/pageModel";
import { projects } from "@/content/profile";
import { useEditor } from "./EditorContext";
import Win from "./Win";

const GUTTER = 29;

type Props = { kind: "home"; gh: GitHubSummary | null } | { kind: "project"; projectId: string };

type Env = { sans: string; mono: string; charW: number };

const reduced = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ───────────── pieces ───────────── */

const Arrow = () => (
  <svg viewBox="0 0 40 24" aria-hidden="true">
    <polygon points="40 12 28 0 28 9 0 9 0 15 28 15 28 24 40 12" />
  </svg>
);

function SansView({ block, charW, active, force }: { block: SansBlock; charW: number; active: boolean; force: boolean }) {
  const ref = useRef<HTMLSpanElement>(null);
  const done = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || done.current) return;
    if (force || reduced()) {
      el.style.opacity = "1";
      el.style.clipPath = "";
      done.current = true;
      return;
    }
    if (!active) return;
    const bands = Math.max(1, Math.round(el.clientHeight / LH));
    const speeds = Array.from({ length: bands }, () => 4 + Math.random() * 2);
    const pts = new Array<number>(bands).fill(0);
    const w = el.clientWidth;
    const id = window.setInterval(() => {
      let all = true;
      let poly = "polygon(0% 100%, 0% 0%";
      let y = 0;
      const step = 100 / bands;
      for (let i = 0; i < bands; i++) {
        pts[i] = Math.min(w, pts[i] + Math.round(speeds[i] * charW));
        if (pts[i] < w) all = false;
        poly += `, ${pts[i]}px ${y.toFixed(3)}%, ${pts[i]}px ${(y + step).toFixed(3)}%`;
        y += step;
      }
      poly += ")";
      el.style.opacity = "1";
      el.style.clipPath = poly;
      if (all) {
        window.clearInterval(id);
        el.style.clipPath = "";
        done.current = true;
      }
    }, 40);
    return () => window.clearInterval(id);
  }, [active, force, charW]);

  return (
    <div className="sans" data-tone={block.tone} data-align={block.align} style={{ top: block.top, left: block.left, width: block.width }}>
      <span ref={ref} style={{ display: "block", opacity: 0 }}>
        {block.lines.map((l, i) => {
          const [a, ...rest] = l.split("→");
          return (
            <span key={i} className="sl" style={{ fontSize: block.size, height: block.size, marginTop: i === 0 ? `${-0.12 * block.size}px` : 0 }}>
              {l.includes("→") ? (
                <>
                  {a}
                  <Arrow />
                  {rest.join("→").trimStart()}
                </>
              ) : (
                l
              )}
            </span>
          );
        })}
      </span>
    </div>
  );
}

const Lines = memo(function Lines({ html, setRef }: { html: string[]; setRef: (i: number, el: HTMLDivElement | null) => void }) {
  return (
    <>
      {html.map((h, i) => (
        <div key={i} className="ln" ref={(el) => setRef(i, el)} dangerouslySetInnerHTML={{ __html: h }} />
      ))}
    </>
  );
});

function BandLink({ band, onOpen, onPreview }: { band: Band; onOpen: (a: "profile" | "contact") => void; onPreview: (id: string | null, top: number) => void }) {
  const inline = band.left !== undefined;
  const style = inline ? { top: band.top, height: band.height, left: GUTTER + (band.left ?? 0) - 2, width: (band.width ?? 0) + 4 } : { top: band.top, height: band.height };
  const nums = !inline ? Array.from({ length: band.rowEnd - band.rowStart }, (_, i) => band.rowStart + i + 1).join("\n") : null;
  const enter = (e: React.PointerEvent) => {
    if (band.previewId && e.pointerType === "mouse") onPreview(band.previewId, band.previewTop ?? band.top);
  };
  const leave = () => band.previewId && onPreview(null, 0);
  const common = {
    className: `band${inline ? " inline" : ""}`,
    style,
    onPointerEnter: enter,
    onPointerLeave: leave,
    onFocus: () => band.previewId && onPreview(band.previewId, band.previewTop ?? band.top),
    onBlur: leave,
  };
  const label = band.external && !band.label.includes("new tab") ? `${band.label} (opens in a new tab)` : band.label;
  const inner = nums ? (
    <span className="bnums" aria-hidden="true">
      {nums}
    </span>
  ) : null;

  if (band.action) {
    return (
      <a
        {...common}
        href={band.href}
        aria-label={label}
        onClick={(e) => {
          e.preventDefault();
          onOpen(band.action!);
        }}
      >
        {inner}
      </a>
    );
  }
  if (band.external) {
    return (
      <a {...common} href={band.href} target="_blank" rel="noopener noreferrer" aria-label={label}>
        {inner}
      </a>
    );
  }
  return (
    <Link {...common} href={band.href} aria-label={label}>
      {inner}
    </Link>
  );
}

/* ───────────── page ───────────── */

export default function FilePage(props: Props) {
  const { openTab, openInfo, store, setPreviewId } = useEditor();
  const slug = props.kind === "home" ? "/" : `/project/${props.projectId}`;
  const title = props.kind === "home" ? "rahul-kumar.js" : `${props.projectId}.js`;
  const project = props.kind === "project" ? projects.find((p) => p.id === props.projectId) : undefined;

  const pageRef = useRef<HTMLDivElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);
  const lineRefs = useRef<(HTMLDivElement | null)[]>([]);
  const maxChar = useRef(0);
  const pointer = useRef<{ x: number; y: number } | null>(null);

  const [env, setEnv] = useState<Env | null>(null);
  const [size, setSize] = useState<{ w: number; h: number } | null>(null);
  const [seed, setSeed] = useState(0);
  const [hoverRow, setHoverRow] = useState<number | null>(null);
  const [maxScroll, setMaxScroll] = useState(0);
  const [restored, setRestored] = useState(false);
  const [forceScroll, setForceScroll] = useState(-1);
  const [preview, setPreview] = useState<{ id: string; top: number; on: boolean } | null>(null);

  /* register the tab, keep the sidebar preview in step */
  useEffect(() => {
    openTab({ slug, title });
    if (project) setPreviewId(project.id);
  }, [slug, title, project, openTab, setPreviewId]);

  /* seed + remembered state for this tab (random only after mount) */
  useEffect(() => {
    let st = store.get(slug);
    if (!st) {
      st = { scroll: 0, maxScroll: 0, maxChar: 0, seed: 1 + Math.floor(Math.random() * 2 ** 30) };
      store.set(slug, st);
    }
    maxChar.current = st.maxChar;
    const t = setTimeout(() => {
      setMaxScroll(st.maxScroll);
      setForceScroll(st.maxChar > 0 ? st.maxScroll : -1);
      setSeed(st.seed);
    }, 0);
    return () => clearTimeout(t);
  }, [slug, store]);

  /* fonts: wait for them, then measure the character width */
  useEffect(() => {
    let dead = false;
    (async () => {
      const root = getComputedStyle(document.documentElement);
      const sans = root.getPropertyValue("--font-hanken").trim() || "sans-serif";
      const mono = root.getPropertyValue("--font-jetbrains").trim() || "monospace";
      try {
        await Promise.all([document.fonts.load(`600 100px ${sans}`), document.fonts.load(`400 12px ${mono}`)]);
        await document.fonts.ready;
      } catch {
        /* measure with fallbacks */
      }
      const ctx = document.createElement("canvas").getContext("2d")!;
      ctx.font = `400 120px ${mono}`;
      const charW = ctx.measureText("0".repeat(50)).width / 50 / 10;
      if (!dead) setEnv({ sans, mono, charW });
    })();
    return () => {
      dead = true;
    };
  }, []);

  /* viewport size, debounced so the sidebar slide does not relayout every frame */
  useEffect(() => {
    const el = pageRef.current;
    if (!el) return;
    let t: number | undefined;
    let first = true;
    const read = () => setSize({ w: el.clientWidth, h: el.clientHeight });
    const ro = new ResizeObserver(() => {
      if (first) {
        first = false;
        read();
        return;
      }
      window.clearTimeout(t);
      t = window.setTimeout(read, 140);
    });
    ro.observe(el);
    return () => {
      ro.disconnect();
      window.clearTimeout(t);
    };
  }, []);

  const measure = useMemo(() => {
    if (!env) return null;
    const ctx = document.createElement("canvas").getContext("2d")!;
    const cache = new Map<string, number>();
    return (text: string, px: number) => {
      const key = `${text}|${px}`;
      const hit = cache.get(key);
      if (hit !== undefined) return hit;
      ctx.font = `600 100px ${env.sans}`;
      const w = (ctx.measureText(text).width / 100) * px - 0.0325 * px * text.length;
      cache.set(key, w);
      return w;
    };
  }, [env]);

  const dim = useMemo<Dim | null>(() => {
    if (!env || !size || !measure || size.w === 0) return null;
    const cw = size.w - GUTTER;
    const mobile = size.w < 640;
    const tablet = size.w < 1000;
    const cols = Math.max(36, Math.floor(cw / env.charW));
    const numCols = mobile || tablet ? 5 : 6;
    const colChars = Math.floor(cols / numCols);
    const M = mobile ? 30 : tablet ? 38 : 45;
    const em = (w: string) => measure(w, 100) / 100;
    const widest = Math.max(em("Résumé"), em("Projects"), em("GitHub"));
    const fit = (cw - env.charW * 4) / widest;
    let S = Math.floor(Math.min(228, cw * 0.162, fit) / 15) * 15;
    S = Math.max(45, S);
    const subEm = Math.max(em("Rahul"), em("Kumar"));
    const S2 = Math.max(60, Math.floor(Math.min(S * 1.1, (cw * 0.9) / subEm, mobile ? 150 : 400) / 15) * 15);
    return { cw, chPx: size.h, cols, charW: env.charW, mobile, tablet, M, S, S2, numCols, colChars, colPx: colChars * env.charW, vhRows: Math.floor(size.h / LH), measure };
  }, [env, size, measure]);

  const model = useMemo<PageModel | null>(() => {
    if (!dim || !seed) return null;
    if (props.kind === "home") return buildHome(dim, seed, props.gh);
    return project ? buildProject(dim, seed, project) : null;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dim, seed, props.kind, props.kind === "home" ? props.gh : null, project]);

  const html = useMemo(() => (model ? Array.from({ length: model.rows }, (_, r) => model.grid.line(r)) : []), [model]);
  const numbers = useMemo(() => (model ? Array.from({ length: model.rows }, (_, i) => i + 1).join("\n") : ""), [model]);
  const setRef = useCallback((i: number, el: HTMLDivElement | null) => {
    lineRefs.current[i] = el;
  }, []);

  /* typing reveal: lines fill left to right, in order, never far ahead of the scroll position */
  const clipLine = useCallback(
    (i: number) => {
      const el = lineRefs.current[i];
      if (!el || !dim) return;
      const k = Math.min(dim.cols, Math.max(0, maxChar.current - i * dim.cols));
      el.style.clipPath = k >= dim.cols ? "" : `inset(0 ${Math.max(0, dim.cw - k * dim.charW)}px 0 0)`;
    },
    [dim],
  );

  useLayoutEffect(() => {
    if (!model || !dim) return;
    if (reduced()) maxChar.current = Infinity;
    for (let i = 0; i < model.rows; i++) clipLine(i);
  }, [model, dim, clipLine]);

  /* restore the scroll position once there is content to scroll */
  useLayoutEffect(() => {
    if (!model || restored) return;
    const st = store.get(slug);
    if (pageRef.current && st) pageRef.current.scrollTop = st.scroll;
    setTimeout(() => setRestored(true), 0);
  }, [model, restored, slug, store]);

  useEffect(() => {
    if (!model || !dim || reduced()) return;
    const el = pageRef.current;
    if (!el) return;
    const total = model.rows * dim.cols;
    const id = window.setInterval(() => {
      const limit = Math.min(total, ((el.scrollTop + el.clientHeight) / LH + 12) * dim.cols);
      if (maxChar.current >= limit) return;
      const prev = maxChar.current;
      const behind = (limit - prev) / dim.cols;
      const next = Math.min(limit, prev + dim.cols * Math.max(1.5, behind / 6));
      maxChar.current = next;
      for (let i = Math.floor(prev / dim.cols); i <= Math.floor(next / dim.cols); i++) clipLine(i);
      const st = store.get(slug);
      if (st) st.maxChar = next;
    }, 40);
    return () => window.clearInterval(id);
  }, [model, dim, clipLine, slug, store]);

  /* hover line + remembered scroll */
  const updateHover = useCallback(() => {
    const p = pointer.current;
    const inner = innerRef.current;
    if (!p || !inner || !model) return;
    const rect = inner.getBoundingClientRect();
    const row = Math.floor((p.y - rect.top) / LH);
    setHoverRow(row >= 0 && row < model.rows ? row : null);
  }, [model]);

  const onScroll = useCallback(() => {
    const el = pageRef.current;
    if (!el || !model) return;
    const st = store.get(slug);
    if (st) {
      st.scroll = el.scrollTop;
      st.maxScroll = Math.max(st.maxScroll, el.scrollTop);
    }
    const t = el.scrollTop;
    if (model.sans.some((b) => b.loadAt > maxScroll && b.loadAt <= t)) setMaxScroll(t);
    if (pointer.current) requestAnimationFrame(updateHover);
  }, [model, maxScroll, slug, store, updateHover]);

  const onPreview = useCallback(
    (id: string | null, top: number) => {
      if (!id) {
        setPreview((p) => (p ? { ...p, on: false } : p));
        return;
      }
      const el = pageRef.current;
      const w = dim ? Math.min(360, Math.round(dim.cw * 0.28)) : 360;
      const h = Math.round(w * WIN_ASPECT) + 22;
      let t = top;
      if (el) t = Math.min(Math.max(t, el.scrollTop + h / 2 + 12), el.scrollTop + el.clientHeight - h / 2 - 12);
      setPreview({ id, top: t, on: true });
      setPreviewId(id);
    },
    [dim, setPreviewId],
  );

  const linesEl = useMemo(() => <Lines html={html} setRef={setRef} />, [html, setRef]);
  const pw = dim ? Math.min(360, Math.round(dim.cw * 0.28)) : 360;

  return (
    <div className={`page`} ref={pageRef} onScroll={onScroll} data-ready={model ? "true" : "false"}>
      {model && dim && (
        <div
          className="page-inner"
          ref={innerRef}
          style={{ height: model.rows * LH }}
          onPointerMove={(e) => {
            if (e.pointerType !== "mouse") return;
            pointer.current = { x: e.clientX, y: e.clientY };
            updateHover();
          }}
          onPointerLeave={() => {
            pointer.current = null;
            setHoverRow(null);
          }}
        >
          <div className="gutter" aria-hidden="true">
            <pre className="nums">{numbers}</pre>
          </div>
          <div className="col" style={{ width: dim.cw }}>
            <div className="ascii" aria-hidden="true">
              {linesEl}
            </div>
            <div aria-hidden="true">
              {model.sans.map((b) => (
                <SansView key={b.id} block={b} charW={dim.charW} active={maxScroll >= b.loadAt} force={b.loadAt <= forceScroll} />
              ))}
            </div>
            {model.windows.map((w) => (
              <Win key={w.id} projectId={w.projectId} width={w.width} style={{ top: w.top, left: w.left }} />
            ))}
          </div>

          <div className={`hl ${hoverRow !== null ? "on" : ""}`} style={{ transform: `translateY(${(hoverRow ?? 0) * LH}px)` }} aria-hidden="true" />
          <div className={`hl-num ${hoverRow !== null ? "on" : ""}`} style={{ transform: `translateY(${(hoverRow ?? 0) * LH}px)` }} aria-hidden="true">
            {(hoverRow ?? 0) + 1}
          </div>

          {model.bands.map((b) => (
            <BandLink key={b.id} band={b} onOpen={(a) => openInfo(a)} onPreview={onPreview} />
          ))}

          {!dim.mobile && preview && (
            <div className={`previews ${preview.on ? "on" : ""}`} style={{ top: preview.top }} aria-hidden="true">
              <Win projectId={preview.id} width={pw} on={preview.on} decorative />
            </div>
          )}
        </div>
      )}
    </div>
  );
}
