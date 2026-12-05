"use client";

import { useEffect, useMemo, useState } from "react";
import { Check, Monitor, Moon, Sun, X } from "lucide-react";
import { useTheme } from "@/components/theme/ThemeProvider";
import { buildScene, type SceneLesson } from "@/components/journey/questScenes";
import { QUEST_THEMES, type Mode, type QuestKey } from "@/lib/theme";

const OPEN_EVENT = "cq:open-theme";
export const openThemePicker = () => window.dispatchEvent(new Event(OPEN_EVENT));

const SAMPLE: SceneLesson[] = [
  { title: "Hello, world", status: "completed", mastery: false },
  { title: "Variables", status: "completed", mastery: false },
  { title: "While loops", status: "current", mastery: false },
  { title: "Loop mastery", status: "locked", mastery: true },
];

const MODE_OPTIONS: { value: Mode; label: string; icon: React.ReactNode }[] = [
  { value: "light", label: "Light", icon: <Sun size={16} /> },
  { value: "dark", label: "Dark", icon: <Moon size={16} /> },
  { value: "system", label: "System", icon: <Monitor size={16} /> },
];

/** Light / dark / system switch. */
export function ModeSwitch({ className = "" }: { className?: string }) {
  const { mode, setMode } = useTheme();
  return (
    <div role="radiogroup" aria-label="Color mode" className={`grid grid-cols-3 gap-1 rounded-xl border border-line bg-card-2 p-1 ${className}`}>
      {MODE_OPTIONS.map((o) => (
        <button
          key={o.value}
          type="button"
          role="radio"
          aria-checked={mode === o.value}
          onClick={() => setMode(o.value)}
          className={`flex items-center justify-center gap-1.5 rounded-lg py-1.5 text-sm font-extrabold transition-colors ${
            mode === o.value ? "bg-card text-ink shadow-sm ring-1 ring-line" : "text-muted hover:text-ink"
          }`}
        >
          {o.icon}
          {o.label}
        </button>
      ))}
    </div>
  );
}

function Preview({ quest, light }: { quest: QuestKey; light: boolean }) {
  const svg = useMemo(() => (quest === "classic" ? null : buildScene(quest, SAMPLE, light, `pv${quest}`)), [quest, light]);
  if (!svg)
    return (
      <div className="flex h-full flex-col justify-center gap-1.5 bg-bg p-3">
        {SAMPLE.map((l, i) => (
          <div key={i} className="flex items-center gap-2 rounded-md border border-line bg-card px-2 py-1">
            <span className={`h-3 w-3 rounded ${l.status === "completed" ? "bg-success" : l.status === "current" ? "bg-primary" : "bg-line-2"}`} />
            <span className="truncate text-[0.65rem] font-bold">{l.title}</span>
          </div>
        ))}
      </div>
    );
  // Tall scenes are cropped to their top; short ones (the board) are fitted whole.
  const tall = svg.h >= svg.w * 0.75;
  return (
    <svg
      viewBox={`0 0 ${svg.w} ${tall ? svg.w * 0.75 : svg.h}`}
      preserveAspectRatio={tall ? "xMidYMin slice" : "xMidYMid meet"}
      style={{ background: "var(--color-card-2)" }}
      className="h-full w-full font-sans"
      aria-hidden
      dangerouslySetInnerHTML={{ __html: svg.svg }}
    />
  );
}

/** Grid of map themes with live previews. */
export function ThemeGrid({ onPick }: { onPick?: () => void }) {
  const { quest, setQuest, light } = useTheme();
  return (
    <div role="radiogroup" aria-label="Map theme" className="grid grid-cols-2 gap-3 sm:grid-cols-3">
      {QUEST_THEMES.map((t) => {
        const on = t.key === quest;
        return (
          <button
            key={t.key}
            type="button"
            role="radio"
            aria-checked={on}
            onClick={() => {
              setQuest(t.key);
              onPick?.();
            }}
            className={`group overflow-hidden rounded-2xl border-2 bg-card text-left transition-transform hover:-translate-y-0.5 ${
              on ? "border-gem" : "border-line"
            }`}
          >
            <div className="relative aspect-[4/3] overflow-hidden">
              <Preview quest={t.key} light={light} />
              {on && (
                <span className="absolute right-2 top-2 grid h-6 w-6 place-items-center rounded-full bg-gem text-[#1b1405]">
                  <Check size={15} strokeWidth={3} />
                </span>
              )}
            </div>
            <div className="px-3 py-2">
              <p className="font-extrabold">
                {t.icon} {t.name}
              </p>
              <p className="line-clamp-2 text-xs font-semibold text-muted">{t.blurb}</p>
            </div>
          </button>
        );
      })}
    </div>
  );
}

/** Theme dialog, opened from the sidebar (or anywhere via openThemePicker()). */
export function ThemePicker() {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const show = () => setOpen(true);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener(OPEN_EVENT, show);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener(OPEN_EVENT, show);
      window.removeEventListener("keydown", onKey);
    };
  }, []);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/55 p-4" onClick={() => setOpen(false)}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Theme"
        className="animate-pop max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-line bg-panel p-5"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="text-xl font-black">Theme</h2>
            <p className="text-sm font-semibold text-muted">Pick a color mode and how your journey map looks.</p>
          </div>
          <button type="button" onClick={() => setOpen(false)} aria-label="Close" className="rounded-lg p-1.5 text-muted hover:bg-card">
            <X size={20} />
          </button>
        </div>
        <p className="mb-2 mt-5 text-[0.7rem] font-extrabold uppercase tracking-wider text-muted">Color mode</p>
        <ModeSwitch className="max-w-sm" />
        <p className="mb-2 mt-5 text-[0.7rem] font-extrabold uppercase tracking-wider text-muted">Journey map</p>
        <ThemeGrid />
      </div>
    </div>
  );
}
