"use client";

import { LearningLink as Link } from "@/components/ui/LearningLink";
import { useEffect, useId, useRef, useState } from "react";
import { X } from "lucide-react";
import { Markdown } from "@/components/ui/Markdown";
import { RoadMap, popoverPosition } from "@/components/journey/RoadMap";
import { useDialogFocus } from "@/components/ui/useDialogFocus";
import type { ChapterView, LessonSummary } from "@/lib/types";

type Current = { chapterId: string; lesson: LessonSummary } | null;

const delay = (i: number) => ({ "--i": i }) as React.CSSProperties;

/** The Journey home page: hero card, chapter banners and a winding quest road per chapter. */
export function QuestRoad({
  heading,
  chapters,
  current,
  completed,
  total,
  levels,
}: {
  /** e.g. "PYTHON · STEP 1 OF 3" */
  heading: string;
  chapters: ChapterView[];
  current: Current;
  completed: number;
  total: number;
  /** Skill-level ladder shown under the hero card. */
  levels?: React.ReactNode;
}) {
  const startOpen = current?.chapterId ?? chapters.find((c) => c.completed < c.lessons.length)?.id ?? chapters.at(-1)?.id;
  const [open, setOpen] = useState<Set<string>>(() => new Set(startOpen ? [startOpen] : []));
  const [sheet, setSheet] = useState<ChapterView | null>(null);
  const currentRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    // Resume where the learner left off, like a game.
    const el = currentRef.current;
    const smooth = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (el && el.getBoundingClientRect().top > window.innerHeight * 0.75) el.scrollIntoView({ block: "center", behavior: smooth ? "smooth" : "auto" });
  }, []);

  const toggle = (id: string) =>
    setOpen((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  const pct = total ? (completed / total) * 100 : 0;

  return (
    <div>
      <section className="qr-hero qr-rise flex items-center gap-4 px-[22px] py-5" style={delay(0)}>
        <div className="relative z-[1] min-w-0 flex-1">
          <small className="text-xs font-extrabold tracking-[0.08em] opacity-75">{heading}</small>
          <h1 className="mb-2 mt-0.5 truncate text-[22px] font-black">{current?.lesson.title ?? "Course complete! 🎉"}</h1>
          <div className="flex items-center gap-2.5">
            <div className="h-2.5 w-full max-w-[220px] overflow-hidden rounded-full bg-[rgb(58_38_0/0.18)]">
              <i className="qr-fill block h-full rounded-full bg-white" style={{ width: `${pct}%` }} />
            </div>
            <span className="shrink-0 text-[13px] font-extrabold tabular-nums">
              {completed} of {total} lessons
            </span>
          </div>
        </div>
        {current ? (
          <Link href={`/lesson/${current.lesson.slug}`} className="btn3d white relative z-[1] shrink-0 px-5 py-[11px] text-sm">
            CONTINUE <span aria-hidden>▸</span>
          </Link>
        ) : (
          <span className="relative z-[1] shrink-0 rounded-[14px] bg-white/70 px-4 py-[11px] text-sm font-black">DONE <span aria-hidden>✓</span></span>
        )}
      </section>

      {levels}

      {chapters.map((ch, idx) => (
        <Chapter
          key={ch.id}
          chapter={ch}
          index={idx}
          open={open.has(ch.id)}
          onToggle={() => toggle(ch.id)}
          onSheet={() => setSheet(ch)}
          currentRef={currentRef}
        />
      ))}

      {sheet && <CheatSheet chapter={sheet} onClose={() => setSheet(null)} />}
    </div>
  );
}

function Chapter({
  chapter,
  index,
  open,
  onToggle,
  onSheet,
  currentRef,
}: {
  chapter: ChapterView;
  index: number;
  open: boolean;
  onToggle: () => void;
  onSheet: () => void;
  currentRef: React.Ref<HTMLButtonElement>;
}) {
  const total = chapter.lessons.length;
  const isProject = chapter.lessons.some((l) => l.kind === "project");
  const done = total > 0 && chapter.completed === total;
  const now = chapter.lessons.some((l) => l.status === "current");
  const locked = !done && !now && chapter.completed === 0;
  const [picked, setPicked] = useState<number | null>(null);
  const roadId = useId();

  useEffect(() => {
    if (picked === null) return;
    const close = () => setPicked(null);
    document.addEventListener("click", close);
    return () => document.removeEventListener("click", close);
  }, [picked]);

  const badge = done
    ? { "--c": "var(--color-success)", "--d": "var(--color-success-strong)", "--ink": "#fff" }
    : now
      ? { "--c": "var(--color-gem)", "--d": "var(--color-gem-strong)", "--ink": "var(--color-gem-ink)" }
      : locked
        ? { "--c": "var(--color-locked)", "--d": "var(--color-locked-strong)", "--ink": "var(--color-locked-ink)" }
        : { "--c": "var(--color-sky)", "--d": "var(--color-primary-strong)", "--ink": "#06283a" };
  const note = isProject
    ? done
      ? "passed · level complete"
      : now
        ? "your level test · build it from scratch"
        : "the test that completes this level"
    : done
      ? "complete"
      : now
        ? "keep going!"
        : locked
          ? "finish the chapter before to unlock"
          : "in progress";

  return (
    <>
      <div className={`qr-rise mt-[34px] mb-2.5 flex items-center gap-3.5 rounded-[18px] border-2 bg-card px-[18px] py-3.5 ${isProject ? "border-amber/70" : "border-line"}`} style={delay(Math.min(index + 1, 8))}>
        <h2 className="flex min-w-0 flex-1">
          <button
            type="button"
            onClick={onToggle}
            aria-expanded={open}
            aria-controls={open ? roadId : undefined}
            className="flex min-w-0 flex-1 items-center gap-3.5 text-left"
          >
            <span className="qr-num grid h-11 w-11 shrink-0 place-items-center rounded-[14px] text-lg font-black" style={badge as React.CSSProperties} aria-hidden>
              {isProject ? "🏆" : done ? "✓" : locked ? "🔒" : chapter.position}
            </span>
            <span className="min-w-0">
              <span className="block truncate text-[17px] font-black">
                {isProject ? chapter.title : `Chapter ${chapter.position} · ${chapter.title}`}
              </span>
              <span className="mt-0.5 block text-[13px] tabular-nums text-muted">
                {chapter.completed} of {total} lessons · {note}
              </span>
            </span>
          </button>
        </h2>
        {chapter.cheat_sheet_md && !locked ? (
          <button
            type="button"
            onClick={onSheet}
            aria-label={`Cheat sheet: ${chapter.title}`}
            aria-haspopup="dialog"
            className="ml-auto shrink-0 rounded-xl border-2 border-line px-3 py-2 text-[13px] text-muted hover:border-faint hover:text-ink"
          >
            <span aria-hidden>📖</span> <span className="hidden sm:inline">Cheat sheet</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={onToggle}
            aria-expanded={open}
            aria-controls={open ? roadId : undefined}
            className="ml-auto shrink-0 rounded-xl border-2 border-line px-3 py-2 text-[13px] text-muted hover:border-faint hover:text-ink"
          >
            {open ? (
              "Hide"
            ) : (
              <>
                <span aria-hidden>👀</span> Preview
              </>
            )}
          </button>
        )}
      </div>

      {open && total > 0 && (
        <RoadMap
          id={roadId}
          ref={now ? currentRef : undefined}
          nodes={chapter.lessons.map((l) => ({ key: l.id, title: l.title, status: l.status, chest: l.kind === "mastery", trophy: l.kind === "project" }))}
          onPick={(i) => setPicked(picked === i ? null : i)}
          className="mt-6 mb-4"
        >
          {picked !== null && (
            <LessonPopover lesson={chapter.lessons[picked]} style={popoverPosition(total, picked)} onClose={() => setPicked(null)} />
          )}
        </RoadMap>
      )}
    </>
  );
}

function LessonPopover({ lesson, style, onClose }: { lesson: LessonSummary; style: React.CSSProperties; onClose: () => void }) {
  const locked = lesson.status === "locked";
  const done = lesson.status === "completed";
  // Non-modal: Escape closes and focus goes back to the road stop.
  const popover = useDialogFocus<HTMLDivElement>(onClose, { trap: false });
  return (
    <div
      ref={popover}
      role="dialog"
      aria-label={lesson.title}
      onClick={(e) => e.stopPropagation()}
      className="qr-popover absolute z-[15] w-[250px] rounded-2xl border-2 border-line bg-card p-3.5 shadow-[var(--shadow-soft)]"
      style={style}
    >
      <button type="button" onClick={onClose} aria-label="Close" className="absolute right-2 top-2 rounded-lg p-1 text-muted hover:bg-card-2">
        <X size={15} />
      </button>
      <span className="inline-block rounded-full bg-gem/20 px-2.5 py-[3px] text-[11px] font-extrabold text-gem">
        {lesson.kind === "project" ? "🏆 FINAL PROJECT" : lesson.kind === "mastery" ? "MASTERY CHALLENGE" : "THEORY + PRACTICE"}
      </span>
      <h2 className="mb-1 mt-2 pr-4 text-base font-black">{lesson.title}</h2>
      <p className="mb-3 text-[13px] text-muted">
        {lesson.kind === "project"
          ? locked
            ? "Finish every lesson in this level to unlock your final project."
            : done
              ? "Passed · you completed this level"
              : "Build a whole project from a brief. Pass every requirement to complete the level."
          : locked
            ? "Finish the lessons before this one to unlock it."
            : done
              ? "Completed · practice again for fun"
              : "Up next · earn XP and gems"}
      </p>
      {locked ? (
        <span className="btn3d locked block w-full py-[11px] text-center text-sm">LOCKED</span>
      ) : (
        <Link href={`/lesson/${lesson.slug}`} className={`btn3d block w-full py-[11px] text-center text-sm ${done ? "teal" : ""}`}>
          {done ? "PRACTICE AGAIN" : "START"}
        </Link>
      )}
    </div>
  );
}

function CheatSheet({ chapter, onClose }: { chapter: ChapterView; onClose: () => void }) {
  // Escape closes, Tab stays inside, focus returns to the Cheat sheet button.
  const dialog = useDialogFocus<HTMLDivElement>(onClose);
  const titleId = useId();
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4" onClick={onClose}>
      <div
        ref={dialog}
        className="animate-pop max-h-[80vh] w-full max-w-lg overflow-y-auto overscroll-contain rounded-[22px] border-2 border-line bg-card p-6"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
      >
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-wider text-muted">Cheat sheet</p>
            <h2 id={titleId} className="text-xl font-black">
              <span className="sr-only">Cheat sheet: </span>
              {chapter.title}
            </h2>
          </div>
          <button type="button" onClick={onClose} className="rounded-lg p-2 hover:bg-card-2" aria-label="Close">
            <X size={18} />
          </button>
        </div>
        <Markdown className="mt-2">{chapter.cheat_sheet_md ?? ""}</Markdown>
      </div>
    </div>
  );
}
