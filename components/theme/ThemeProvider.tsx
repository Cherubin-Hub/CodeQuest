"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { MODE_COOKIE, QUEST_COOKIE, type Mode, type QuestKey } from "@/lib/theme";

type ThemeState = {
  mode: Mode;
  quest: QuestKey;
  /** Mode after resolving "system" against the device setting. */
  light: boolean;
  setMode: (m: Mode) => void;
  setQuest: (q: QuestKey) => void;
};

const ThemeContext = createContext<ThemeState | null>(null);

const ONE_YEAR = 60 * 60 * 24 * 365;
function saveCookie(name: string, value: string) {
  document.cookie = `${name}=${value}; path=/; max-age=${ONE_YEAR}; samesite=lax`;
}

export function ThemeProvider({
  initialMode,
  initialQuest,
  children,
}: {
  initialMode: Mode;
  initialQuest: QuestKey;
  children: React.ReactNode;
}) {
  const [mode, setModeState] = useState<Mode>(initialMode);
  const [quest, setQuestState] = useState<QuestKey>(initialQuest);
  const [systemLight, setSystemLight] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-color-scheme: light)");
    const update = () => setSystemLight(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  const setMode = useCallback((m: Mode) => {
    setModeState(m);
    document.documentElement.dataset.mode = m;
    saveCookie(MODE_COOKIE, m);
  }, []);

  const setQuest = useCallback((q: QuestKey) => {
    setQuestState(q);
    document.documentElement.dataset.quest = q;
    saveCookie(QUEST_COOKIE, q);
  }, []);

  const light = mode === "light" || (mode === "system" && systemLight);

  // Keep <meta name="theme-color"> (from generateViewport) in step when the mode changes on the client.
  useEffect(() => {
    document.querySelectorAll('meta[name="theme-color"]').forEach((m) => m.setAttribute("content", light ? "#fff8ee" : "#12141a"));
  }, [light]);

  const value = useMemo(() => ({ mode, quest, light, setMode, setQuest }), [mode, quest, light, setMode, setQuest]);
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error("useTheme must be used inside ThemeProvider");
  return ctx;
}
