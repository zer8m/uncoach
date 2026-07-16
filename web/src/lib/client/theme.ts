"use client";
import { useEffect, useState } from "react";

export type Theme = "light" | "dark";

/** 다크/라이트 테마 토글 훅 — <html data-theme> + localStorage 유지 */
export function useTheme(): [Theme, () => void] {
  const [theme, setTheme] = useState<Theme>("light");

  useEffect(() => {
    const t = (document.documentElement.dataset.theme as Theme) || "light";
    setTheme(t);
  }, []);

  const toggle = () => {
    const next: Theme = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    try {
      localStorage.setItem("uncoach-theme", next);
    } catch {}
    setTheme(next);
  };

  return [theme, toggle];
}
