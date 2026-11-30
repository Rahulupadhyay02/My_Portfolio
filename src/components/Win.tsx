"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { projects } from "@/content/profile";
import { covers } from "./ProjectCovers";

import { WIN_ASPECT, WIN_LOGICAL_W } from "@/lib/ascii";

/** A small browser-style window around a project's illustrated preview. */
export default function Win({
  projectId,
  width,
  on,
  decorative = false,
  style,
  className = "",
}: {
  projectId: string;
  width: number;
  /** when set, controls the open animation; when undefined, opens as it scrolls into view */
  on?: boolean;
  decorative?: boolean;
  style?: CSSProperties;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [seen, setSeen] = useState(false);
  const project = projects.find((p) => p.id === projectId);
  const Cover = covers[projectId];

  useEffect(() => {
    if (on !== undefined || !ref.current) return;
    const el = ref.current;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      setTimeout(() => setSeen(true), 0);
      return;
    }
    const io = new IntersectionObserver(
      (es) => {
        if (es.some((e) => e.isIntersecting)) {
          setTimeout(() => setSeen(true), 250);
          io.disconnect();
        }
      },
      { threshold: 0.15 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [on]);

  const bodyH = Math.round(width * WIN_ASPECT);
  const scale = width / WIN_LOGICAL_W;
  const open = on ?? seen;

  return (
    <div
      ref={ref}
      className={`win ${open ? "in" : ""} ${className}`}
      style={{ width, height: bodyH + 22, ...style }}
      aria-hidden={decorative || undefined}
    >
      <div className="win-in">
        <div className="win-chrome" aria-hidden="true">
          <i />
          <i />
          <i />
        </div>
        <div className="win-body-inner">
          <div className="win-scale" style={{ transform: `scale(${scale})` }}>
            {Cover ? Cover() : null}
          </div>
        </div>
      </div>
      {project && !decorative ? <span className="sr-only-text">{project.name} preview</span> : null}
    </div>
  );
}
