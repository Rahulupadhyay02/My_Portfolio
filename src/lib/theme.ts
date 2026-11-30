"use client";

import { useSyncExternalStore } from "react";

export type Theme = "dark" | "light";

import { KEY } from "./theme-script";
import { META } from "./theme-script";

function read(): Theme {
  return document.documentElement.dataset.theme === "light" ? "light" : "dark";
}

function subscribe(cb: () => void) {
  const mo = new MutationObserver(cb);
  mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  return () => mo.disconnect();
}

/** Current theme. The server and first client render assume dark, the default. */
export function useTheme(): Theme {
  return useSyncExternalStore(subscribe, read, () => "dark");
}

export function setTheme(next: Theme) {
  const root = document.documentElement;
  root.classList.add("theme-switching");
  root.dataset.theme = next;
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", META[next]);
  try {
    localStorage.setItem(KEY, next);
  } catch {
    /* private mode: the choice just won't persist */
  }
  window.setTimeout(() => root.classList.remove("theme-switching"), 450);
}
