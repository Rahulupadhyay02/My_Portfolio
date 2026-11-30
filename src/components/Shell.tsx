"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { ChevronDown, Moon, PanelLeft, Sun, X } from "lucide-react";
import { setTheme, useTheme } from "@/lib/theme";
import { EditorProvider, useEditor } from "./EditorContext";
import Sidebar from "./Sidebar";

function Chrome({ children }: { children: ReactNode }) {
  const { tabs, closeTab, infoOpen, openInfo, closeInfo } = useEditor();
  const theme = useTheme();
  const path = usePathname() || "/";
  const router = useRouter();
  const tabsRef = useRef<HTMLDivElement>(null);
  const [overflow, setOverflow] = useState(false);
  const [menu, setMenu] = useState(false);

  // The first real mouse movement switches hover styling on; touch never does.
  useEffect(() => {
    const on = (e: PointerEvent) => {
      if (e.pointerType === "mouse") document.documentElement.classList.add("mouse");
    };
    const off = (e: PointerEvent) => {
      if (e.pointerType === "touch") document.documentElement.classList.remove("mouse");
    };
    window.addEventListener("pointermove", on, { passive: true });
    window.addEventListener("pointerdown", off, { passive: true });
    return () => {
      window.removeEventListener("pointermove", on);
      window.removeEventListener("pointerdown", off);
    };
  }, []);

  // Tabs that do not fit collapse behind a chevron menu; the active one stays in view.
  useLayoutEffect(() => {
    const el = tabsRef.current;
    if (!el) return;
    const measure = () => setOverflow(el.scrollWidth > el.clientWidth + 1);
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    const active = el.querySelector<HTMLElement>('[aria-current="page"]');
    active?.scrollIntoView({ inline: "nearest", block: "nearest" });
    return () => ro.disconnect();
  }, [tabs, path]);

  useEffect(() => {
    if (!menu) return;
    const close = () => setMenu(false);
    const key = (e: KeyboardEvent) => e.key === "Escape" && close();
    window.addEventListener("pointerdown", close);
    window.addEventListener("keydown", key);
    return () => {
      window.removeEventListener("pointerdown", close);
      window.removeEventListener("keydown", key);
    };
  }, [menu]);

  const isLight = theme === "light";

  return (
    <div className="gui" data-info={infoOpen}>
      <Sidebar />
      <div className="main">
        <header className="bar">
          <nav className="tabs" ref={tabsRef} aria-label="Open files">
            {tabs.map((t) => {
              const current = t.slug === path;
              return (
                <span key={t.slug} style={{ display: "flex", flex: "none" }}>
                  <Link href={t.slug} className="tab" aria-current={current ? "page" : undefined} style={t.slug !== "/" ? { paddingRight: 4 } : undefined}>
                    {t.title}
                  </Link>
                  {t.slug !== "/" && (
                    <button
                      type="button"
                      className="tab-close"
                      aria-label={`Close ${t.title}`}
                      style={{ margin: "9px 6px 0 -2px", color: current ? "var(--color-sodium)" : "var(--color-ash)" }}
                      onClick={() => {
                        const next = closeTab(t.slug);
                        if (current && next) router.push(next.slug);
                      }}
                    >
                      <X size={11} aria-hidden="true" />
                    </button>
                  )}
                </span>
              );
            })}
          </nav>
          <div className="bar-buttons">
            {overflow && (
              <button type="button" className="bar-btn" aria-label="Show all open files" aria-expanded={menu} onPointerDown={(e) => e.stopPropagation()} onClick={() => setMenu((m) => !m)}>
                <ChevronDown aria-hidden="true" />
              </button>
            )}
            <button type="button" className="bar-btn" aria-label={isLight ? "Switch to dark mode" : "Switch to light mode"} onClick={() => setTheme(isLight ? "dark" : "light")}>
              {isLight ? <Moon aria-hidden="true" /> : <Sun aria-hidden="true" />}
            </button>
            <button type="button" className="bar-btn" aria-label={infoOpen ? "Close sidebar" : "Open sidebar"} aria-expanded={infoOpen} onClick={() => (infoOpen ? closeInfo() : openInfo())}>
              <PanelLeft aria-hidden="true" />
            </button>
          </div>
          {menu && (
            <div className="menu" role="menu" onPointerDown={(e) => e.stopPropagation()}>
              {tabs.map((t) => (
                <Link key={t.slug} href={t.slug} role="menuitem" aria-current={t.slug === path ? "page" : undefined} onClick={() => setMenu(false)}>
                  {t.title}
                </Link>
              ))}
            </div>
          )}
        </header>
        <main className="content" id="main">
          {children}
        </main>
      </div>
    </div>
  );
}

export default function Shell({ children }: { children: ReactNode }) {
  return (
    <EditorProvider>
      <Chrome>{children}</Chrome>
    </EditorProvider>
  );
}
