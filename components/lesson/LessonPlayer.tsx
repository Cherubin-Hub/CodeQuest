"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { Check, CircleX, Lightbulb, Loader2, Play, RotateCcw, Send, X, Zap } from "lucide-react";
import { completeLesson } from "@/app/actions";
import { Markdown } from "@/components/ui/Markdown";
import { runCode } from "@/lib/runner/runCode";
import type { RunResult } from "@/lib/runner/harness";
import type { CompleteLessonResult, LessonFull, LessonStatus } from "@/lib/types";
import { RewardModal } from "./RewardModal";

const CodeEditor = dynamic(() => import("./CodeEditor"), {
  ssr: false,
  loading: () => <div className="h-full animate-pulse bg-sunken" />,
});

type Props = {
  lesson: LessonFull;
  completed: boolean;
  chapterTitle: string;
  chapterLessons: { id: string; status: LessonStatus }[];
  nextSlug: string | null;
  energy: number;
};

function draftKey(slug: string) {
  return `cq:code:${slug}`;
}

function loadDraft(slug: string, fallback: string) {
  if (typeof window === "undefined") return fallback;
  try {
    return window.localStorage.getItem(draftKey(slug)) ?? fallback;
  } catch {
    return fallback;
  }
}

export function LessonPlayer({ lesson, completed, chapterTitle, chapterLessons, nextSlug, energy }: Props) {
  const [code, setCode] = useState(() => loadDraft(lesson.slug, lesson.starter_code));
  const [result, setResult] = useState<RunResult | null>(null);
  const [tab, setTab] = useState<"console" | "tests">("console");
  const [busy, setBusy] = useState<null | "run" | "submit">(null);
  const [failedSubmits, setFailedSubmits] = useState(0);
  const [showHint, setShowHint] = useState(false);
  const [reward, setReward] = useState<CompleteLessonResult | null>(null);
  const [serverError, setServerError] = useState<string | null>(null);

  // Persist the learner's code per lesson (best effort).
  useEffect(() => {
    try {
      window.localStorage.setItem(draftKey(lesson.slug), code);
    } catch {
      /* storage unavailable */
    }
  }, [code, lesson.slug]);

  const run = useCallback(async () => {
    setBusy("run");
    const r = await runCode(code, lesson.tests);
    setResult(r);
    setTab("console");
    setBusy(null);
  }, [code, lesson.tests]);

  const submit = useCallback(async () => {
    setBusy("submit");
    setServerError(null);
    const r = await runCode(code, lesson.tests);
    setResult(r);
    setTab("tests");
    const passed = !r.error && r.results.length > 0 && r.results.every((t) => t.passed);
    if (!passed) {
      setFailedSubmits((n) => n + 1);
      setBusy(null);
      return;
    }
    try {
      const res = await completeLesson(lesson.id);
      if (res.error) setServerError(res.error);
      else if (res.result) setReward(res.result);
    } catch {
      setServerError("the server could not be reached. Please try again.");
    } finally {
      setBusy(null);
    }
  }, [code, lesson.id, lesson.tests]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
        e.preventDefault();
        if (!busy) {
          if (e.shiftKey) void submit();
          else void run();
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [busy, run, submit]);

  const passedCount = result?.results.filter((r) => r.passed).length ?? 0;
  const isMastery = lesson.kind === "mastery";

  return (
    <div className="flex h-screen flex-col">
      {/* Top bar */}
      <header className="flex h-14 shrink-0 items-center gap-4 border-b border-line bg-panel px-4">
        <Link href="/" className="rounded-lg p-1.5 text-muted hover:bg-card hover:text-ink" aria-label="Back to journey">
          <X size={20} />
        </Link>
        <div className="flex min-w-0 flex-1 items-center gap-3">
          <span className="hidden truncate text-sm font-bold text-muted sm:block">{chapterTitle}</span>
          <div className="flex max-w-md flex-1 gap-1">
            {chapterLessons.map((l) => (
              <div
                key={l.id}
                className={`h-2 flex-1 rounded-full ${
                  l.id === lesson.id ? "bg-primary" : l.status === "completed" ? "bg-success" : "bg-line"
                }`}
              />
            ))}
          </div>
        </div>
        {energy > 0 && !completed && (
          <span className="flex items-center gap-1 rounded-full bg-primary-soft px-2.5 py-1 text-xs font-extrabold text-primary" title="Your next lesson earns double XP">
            <Zap size={13} fill="currentColor" /> 2× XP
          </span>
        )}
        <span className={`rounded-full px-2.5 py-1 text-xs font-extrabold ${isMastery ? "bg-amber/25 text-[#e0a526]" : "bg-card-2 text-ink/80"}`}>
          {isMastery ? "Mastery" : "Theory + Practice"}
        </span>
      </header>

      <div className="grid min-h-0 flex-1 grid-cols-1 lg:grid-cols-[minmax(340px,1fr)_minmax(0,1.25fr)]">
        {/* Theory + task */}
        <section className="min-h-0 overflow-y-auto border-b border-line p-5 sm:p-8 lg:border-b-0 lg:border-r">
          <div className="mx-auto max-w-2xl">
            <h1 className="text-2xl font-black">{lesson.title}</h1>
            {completed && (
              <p className="mt-2 inline-flex items-center gap-1 rounded-md bg-success-soft px-2 py-1 text-xs font-bold text-success">
                <Check size={13} /> Completed — practice as much as you like
              </p>
            )}
            <Markdown className="mt-3">{lesson.theory_md}</Markdown>

            <div className="mt-6 rounded-xl border border-primary/40 bg-primary-soft/40 p-4">
              <p className="text-xs font-extrabold uppercase tracking-wider text-primary">Your task</p>
              <Markdown className="mt-1">{lesson.task_md}</Markdown>
            </div>

            {lesson.hint && (
              <div className="mt-4">
                {showHint ? (
                  <div className="rounded-xl border border-gem/40 bg-gem/10 p-4">
                    <p className="flex items-center gap-1 text-xs font-extrabold uppercase tracking-wider text-gem">
                      <Lightbulb size={14} /> Hint
                    </p>
                    <Markdown className="mt-1">{lesson.hint}</Markdown>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setShowHint(true)}
                    className={`flex items-center gap-1.5 rounded-lg border border-line px-3 py-2 text-sm font-bold text-muted hover:text-ink ${
                      failedSubmits >= 2 ? "animate-pulse border-gem/60 text-gem" : ""
                    }`}
                  >
                    <Lightbulb size={15} /> {failedSubmits >= 2 ? "Stuck? Show a hint" : "Show hint"}
                  </button>
                )}
              </div>
            )}
          </div>
        </section>

        {/* Editor + output */}
        <section className="flex min-h-[560px] flex-col lg:min-h-0">
          <div className="flex items-center justify-between border-b border-line bg-panel px-4 py-2">
            <span className="font-mono text-xs text-muted">main.js</span>
            <button
              type="button"
              onClick={() => {
                setCode(lesson.starter_code);
                setResult(null);
              }}
              className="flex items-center gap-1 rounded-md px-2 py-1 text-xs font-bold text-muted hover:bg-card hover:text-ink"
            >
              <RotateCcw size={13} /> Reset
            </button>
          </div>

          <div className="min-h-[240px] flex-1 overflow-hidden">
            <CodeEditor value={code} onChange={setCode} />
          </div>

          <div className="flex h-[38%] min-h-[190px] flex-col border-t border-line bg-panel">
            <div className="flex items-center gap-1 border-b border-line px-2">
              {(["console", "tests"] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setTab(t)}
                  className={`border-b-2 px-3 py-2 text-xs font-extrabold uppercase tracking-wide ${
                    tab === t ? "border-primary text-ink" : "border-transparent text-muted hover:text-ink"
                  }`}
                >
                  {t === "console" ? "Console" : `Tests${result ? ` ${passedCount}/${result.results.length}` : ""}`}
                </button>
              ))}
              <div className="ml-auto flex gap-2 py-1.5">
                <button
                  type="button"
                  onClick={run}
                  disabled={!!busy}
                  title="Run (Ctrl+Enter)"
                  className="btn-3d flex items-center gap-1.5 rounded-lg bg-card-2 px-4 py-1.5 text-sm font-extrabold text-ink disabled:opacity-60"
                >
                  {busy === "run" ? <Loader2 size={15} className="animate-spin" /> : <Play size={15} />} Run
                </button>
                <button
                  type="button"
                  onClick={submit}
                  disabled={!!busy}
                  title="Submit (Ctrl+Shift+Enter)"
                  className="btn-3d flex items-center gap-1.5 rounded-lg bg-success px-4 py-1.5 text-sm font-extrabold text-white disabled:opacity-60"
                >
                  {busy === "submit" ? <Loader2 size={15} className="animate-spin" /> : <Send size={15} />} Submit
                </button>
              </div>
            </div>

            <div className="min-h-0 flex-1 overflow-y-auto p-3 font-mono text-[13px]">
              {serverError && <p className="mb-2 text-red-300">Couldn&apos;t save your progress: {serverError}</p>}
              {tab === "console" ? (
                result ? (
                  <>
                    {result.logs.map((l, i) => (
                      <pre key={i} className="whitespace-pre-wrap text-ink">
                        {l}
                      </pre>
                    ))}
                    {result.logs.length === 0 && !result.error && <p className="text-faint">(no output)</p>}
                    {result.error && <pre className="mt-1 whitespace-pre-wrap text-red-300">{result.error}</pre>}
                  </>
                ) : (
                  <p className="text-faint">Press Run to see your output. Submit checks your solution.</p>
                )
              ) : result ? (
                <ul className="space-y-1.5 font-sans text-sm">
                  {result.error && <li className="font-mono text-[13px] text-red-300">{result.error}</li>}
                  {result.results.map((t, i) => (
                    <li key={i} className="flex gap-2">
                      {t.passed ? (
                        <Check size={16} className="mt-0.5 shrink-0 text-success" />
                      ) : (
                        <CircleX size={16} className="mt-0.5 shrink-0 text-red-400" />
                      )}
                      <span>
                        <span className={t.passed ? "text-ink" : "text-red-200"}>{t.name}</span>
                        {!t.passed && t.message && (
                          <pre className="mt-0.5 whitespace-pre-wrap font-mono text-xs text-muted">{t.message}</pre>
                        )}
                      </span>
                    </li>
                  ))}
                </ul>
              ) : (
                <ul className="space-y-1.5 font-sans text-sm text-muted">
                  {lesson.tests.map((t, i) => (
                    <li key={i} className="flex gap-2">
                      <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-line-2" />
                      {t.name}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </section>
      </div>

      {reward && <RewardModal reward={reward} nextSlug={nextSlug} onClose={() => setReward(null)} />}
    </div>
  );
}
