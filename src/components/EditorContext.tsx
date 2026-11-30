"use client";

import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";

export type Tab = { slug: string; title: string };
export type TabState = { scroll: number; maxScroll: number; maxChar: number; seed: number };
export type InfoTab = "profile" | "contact";

type Editor = {
  tabs: Tab[];
  openTab: (t: Tab) => void;
  closeTab: (slug: string) => Tab | null;
  infoOpen: boolean;
  infoTab: InfoTab;
  openInfo: (t?: InfoTab) => void;
  closeInfo: () => void;
  setInfoTab: (t: InfoTab) => void;
  previewId: string;
  setPreviewId: (id: string) => void;
  /** per-tab scroll position, typing progress and texture seed: tabs keep their state */
  store: Map<string, TabState>;
};

const Ctx = createContext<Editor | null>(null);

export const HOME_TAB: Tab = { slug: "/", title: "rahul-kumar.js" };

export function EditorProvider({ children }: { children: ReactNode }) {
  const [tabs, setTabs] = useState<Tab[]>([HOME_TAB]);
  const [infoOpen, setInfoOpen] = useState(false);
  const [infoTab, setInfoTab] = useState<InfoTab>("profile");
  const [previewId, setPreviewId] = useState("hiresense");
  const [store] = useState(() => new Map<string, TabState>());

  const openTab = useCallback((t: Tab) => setTabs((cur) => (cur.some((x) => x.slug === t.slug) ? cur : [...cur, t])), []);
  const closeTab = useCallback(
    (slug: string) => {
      const i = tabs.findIndex((t) => t.slug === slug);
      if (i < 0 || slug === "/") return null;
      const rest = tabs.filter((t) => t.slug !== slug);
      setTabs(rest);
      store.delete(slug);
      return rest[Math.min(i, rest.length - 1)] ?? HOME_TAB;
    },
    [tabs, store],
  );
  const openInfo = useCallback((t?: InfoTab) => {
    if (t) setInfoTab(t);
    setInfoOpen(true);
  }, []);
  const closeInfo = useCallback(() => setInfoOpen(false), []);

  const value = useMemo<Editor>(
    () => ({ tabs, openTab, closeTab, infoOpen, infoTab, openInfo, closeInfo, setInfoTab, previewId, setPreviewId, store }),
    [tabs, openTab, closeTab, infoOpen, infoTab, openInfo, closeInfo, previewId, store],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useEditor() {
  const v = useContext(Ctx);
  if (!v) throw new Error("useEditor outside EditorProvider");
  return v;
}
