"use client";

import { LearningLink as Link } from "@/components/ui/LearningLink";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { ChevronDown, ChevronRight, X } from "lucide-react";
import { ChapterList } from "@/components/journey/ChapterList";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { QuestLoader } from "@/components/theme/QuestLoader";
import { useTheme } from "@/components/theme/ThemeProvider";
import { buildScene } from "@/components/journey/questScenes";
import type { QuestKey } from "@/lib/theme";
import type { ChapterView, LessonSummary } from "@/lib/types";

type MapKey = Exclude<QuestKey, "classic">;

/** The journey as a themed, animated quest map (or the classic list). */
export function QuestMap({ chapters, openChapterId }: { chapters: ChapterView[]; openChapterId?: string }) {
  const { quest, light } = useTheme();
  // Scenes depend on the resolved light/dark mode, which is only known in the browser,
  // so the first paint (and every theme switch) shows the theme's loading animation.
  const [shownQuest, setShownQuest] = useState<QuestKey | null>(null);
  const loading = shownQuest !== quest;
  useEffect(() => {
    const t = setTimeout(() => setShownQuest(quest), shownQuest === null ? 350 : 900);
    return () => clearTimeout(t);
  }, [quest, shownQuest]);

  if (quest === "classic") return <ChapterList chapters={chapters} openChapterId={openChapterId} />;
  if (loading) return <QuestLoader quest={quest} />;
  return <MapChapters key={quest} quest={quest} light={light} chapters={chapters} openChapterId={openChapterId} />;
}

function MapChapters({
  quest,
  light,
  chapters,
  openChapterId,
}: {
  quest: MapKey;
  light: boolean;
  chapters: ChapterView[];
  openChapterId?: string;
}) {
  const [open, setOpen] = useState<Set<string>>(() => new Set([openChapterId ?? chapters[0]?.id].filter(Boolean) as string[]));
  const currentRef = useRef<HTMLElement>(null);
  useEffect(() => {
    // Bring the chapter the learner is on into view, like a game resuming where you left off.
    const el = currentRef.current;
    const smooth = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (el && el.getBoundingClientRect().top > window.innerHeight * 0.6) el.scrollIntoView({ block: "start", behavior: smooth ? "smooth" : "auto" });
  }, []);
  const toggle = (id: string) =>
    setOpen((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  return (
    <div className="space-y-3">
      {chapters.map((ch) => (
        <section
          key={ch.id}
          ref={ch.id === openChapterId ? currentRef : undefined}
          className="scroll-mt-4 overflow-hidden rounded-2xl border border-line bg-card shadow-[0_5px_0_rgb(0_0_0/0.18)]"
        >
          <ChapterBanner chapter={ch} expanded={open.has(ch.id)} onToggle={() => toggle(ch.id)} />
          {open.has(ch.id) && ch.lessons.length > 0 && <ChapterScene quest={quest} light={light} chapter={ch} />}
        </section>
      ))}
    </div>
  );
}

function ChapterBanner({ chapter, expanded, onToggle }: { chapter: ChapterView; expanded: boolean; onToggle: () => void }) {
  const total = chapter.lessons.length;
  const pct = total ? Math.round((chapter.completed / total) * 100) : 0;
  const done = total > 0 && chapter.completed === total;
  const active = chapter.lessons.some((l) => l.status === "current");
  const locked = !done && !active && chapter.completed === 0;
  const badge = done ? "bg-success text-white" : active ? "bg-gem text-[#1b1405]" : "bg-card-2 text-muted";
  return (
    <button type="button" onClick={onToggle} aria-expanded={expanded} className="flex w-full items-center gap-3 px-4 py-3 text-left">
      <span className={`grid h-11 w-11 shrink-0 place-items-center rounded-xl text-lg font-black ${badge}`}>
        {done ? "✓" : locked ? "🔒" : chapter.position}
      </span>
      <span className="min-w-0 flex-1">
        <span className="flex items-center gap-2 text-[0.7rem] font-extrabold uppercase tracking-wider text-muted">
          Chapter {chapter.position}
          {done && <span className="rounded bg-success-soft px-1.5 py-0.5 text-[0.6rem] text-success">Completed</span>}
          {active && <span className="rounded bg-gem/20 px-1.5 py-0.5 text-[0.6rem] text-gem">You are here</span>}
        </span>
        <span className="block truncate text-lg font-extrabold">{chapter.title}</span>
        <ProgressBar value={pct} color={done ? "var(--color-success)" : "var(--color-gem)"} height={6} className="mt-1.5" />
      </span>
      <span className="flex items-center gap-1 text-xs font-bold text-muted">
        {chapter.completed}/{total}
        {expanded ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
      </span>
    </button>
  );
}

function ChapterScene({ quest, light, chapter }: { quest: MapKey; light: boolean; chapter: ChapterView }) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const scene = useMemo(
    () =>
      buildScene(
        quest,
        chapter.lessons.map((l) => ({ title: l.title, status: l.status, mastery: l.kind === "mastery" })),
        light,
        `q${uid}`,
      ),
    [quest, chapter.lessons, light, uid],
  );
  const [picked, setPicked] = useState<number | null>(null);
  const pct = (v: number, of: number) => `${(v / of) * 100}%`;

  return (
    <div className="relative border-t border-line">
      <svg
        viewBox={`0 0 ${scene.w} ${scene.h}`}
        className="block h-auto w-full font-sans"
        aria-hidden
        dangerouslySetInnerHTML={{ __html: scene.svg }}
      />
      {scene.hits.map((hit, i) => {
        const l = chapter.lessons[i];
        return (
          <button
            key={l.id}
            type="button"
            onClick={() => setPicked(picked === i ? null : i)}
            aria-label={`${l.title} (${l.status === "completed" ? "completed" : l.status === "current" ? "up next" : "locked"})`}
            className="absolute cursor-pointer rounded-xl focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-primary"
            style={{ left: pct(hit.x, scene.w), top: pct(hit.y, scene.h), width: pct(hit.w, scene.w), height: pct(hit.h, scene.h) }}
          />
        );
      })}
      {picked !== null && (
        <LessonPopover
          lesson={chapter.lessons[picked]}
          onClose={() => setPicked(null)}
          style={{
            left: `clamp(8px, calc(${pct(scene.hits[picked].x + scene.hits[picked].w / 2, scene.w)} - 130px), calc(100% - 268px))`,
            top: pct(scene.hits[picked].y + scene.hits[picked].h, scene.h),
          }}
        />
      )}
    </div>
  );
}

function LessonPopover({ lesson, onClose, style }: { lesson: LessonSummary; onClose: () => void; style: React.CSSProperties }) {
  const locked = lesson.status === "locked";
  return (
    <div role="dialog" aria-label={lesson.title} className="animate-pop absolute z-10 mt-2 w-[260px] rounded-2xl border border-line bg-card p-4 shadow-xl" style={style}>
      <button type="button" onClick={onClose} aria-label="Close" className="absolute right-2 top-2 rounded-lg p-1 text-muted hover:bg-card-2">
        <X size={16} />
      </button>
      <p className="text-[0.7rem] font-extrabold uppercase tracking-wider text-muted">
        {lesson.kind === "mastery" ? "Mastery challenge" : "Theory + practice"}
      </p>
      <p className="mt-0.5 pr-5 text-lg font-black leading-tight">{lesson.title}</p>
      {locked ? (
        <p className="mt-3 rounded-xl bg-card-2 px-3 py-2.5 text-center text-sm font-bold text-muted">🔒 Finish the previous lesson to unlock</p>
      ) : (
        <Link
          href={`/lesson/${lesson.slug}`}
          className={`btn-3d mt-3 block rounded-xl py-2.5 text-center text-sm font-black tracking-wide text-white ${
            lesson.status === "current" ? "bg-success" : "bg-primary-strong"
          }`}
        >
          {lesson.status === "current" ? "START" : "REVIEW"}
        </Link>
      )}
    </div>
  );
}
