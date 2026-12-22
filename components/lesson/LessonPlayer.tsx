"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { Check, CircleX, Lightbulb, ListChecks, Loader2, Play, RotateCcw, Send, Table2, X, Zap } from "lucide-react";
import { completeLesson } from "@/app/actions";
import { Markdown } from "@/components/ui/Markdown";
import { runCode } from "@/lib/runner/runCode";
import { getJavaScriptLab } from "@/lib/runner/javascriptLab";
import { runPython, warmUpPython } from "@/lib/runner/runPython";
import { runTypeScript, warmUpTypeScript } from "@/lib/runner/runTypeScript";
import { runHtml } from "@/lib/runner/runHtml";
import { runTailwind } from "@/lib/runner/runTailwind";
import { runPhp } from "@/lib/runner/runPhp";
import { runDjango, warmUpDjango } from "@/lib/runner/runDjango";
import { runAspnet } from "@/lib/runner/runAspnet";
import { runTerminal } from "@/lib/runner/runTerminal";
import { runPowershell } from "@/lib/runner/runPowershell";
import { runGit } from "@/lib/runner/runGit";
import { runDocker } from "@/lib/runner/runDocker";
import { runK8s } from "@/lib/runner/runK8s";
import { runDart } from "@/lib/runner/runDart";
import { runSwift } from "@/lib/runner/runSwift";
import { runKotlin } from "@/lib/runner/runKotlin";
import { runJava } from "@/lib/runner/runJava";
import { runCsharp } from "@/lib/runner/runCsharp";
import { runGo } from "@/lib/runner/runGo";
import { runRuby } from "@/lib/runner/runRuby";
import { runLua } from "@/lib/runner/runLua";
import { runNode } from "@/lib/runner/runNode";
import { previewTables, runSql, warmUpSql, type TablePreview } from "@/lib/runner/runSql";
import { extraLanguage } from "@/lib/runner/extraLanguages";
import type { LessonTest, RunResult } from "@/lib/runner/harness";
import type { CompleteLessonResult, LessonFull, LessonStatus } from "@/lib/types";
import { RewardModal } from "./RewardModal";
import { LessonQuiz } from "./LessonQuiz";
import { markQuizDone, setSkipQuizzes, useQuizGate } from "@/lib/quizPrefs";
import { ReactPreview, type ReactPreviewHandle } from "./ReactPreview";
import { HtmlPreview } from "./HtmlPreview";

const CodeEditor = dynamic(() => import("./CodeEditor"), {
  ssr: false,
  loading: () => <div className="h-full bg-sunken motion-safe:animate-pulse" />,
});
const MultiFileEditor = dynamic(() => import("./MultiFileEditor"), {
  ssr: false,
  loading: () => <div className="h-full bg-sunken motion-safe:animate-pulse" />,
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
  const isPython = lesson.language === "python";
  const jsLab = lesson.language === "javascript" ? getJavaScriptLab(lesson.setup_code) : null;
  const isJsLab = jsLab !== null;
  const isSql = lesson.language === "sql";
  const isNative = lesson.language === "react-native";
  // React and React Native lessons both render into the live Preview.
  const isReact = lesson.language === "react" || isNative;
  const isTs = lesson.language === "typescript";
  const isHtml = lesson.language === "html";
  const isTailwind = lesson.language === "tailwind";
  const isNode = lesson.language === "node";
  const isNext = lesson.language === "nextjs";
  const isAngular = lesson.language === "angular";
  const isVue = lesson.language === "vue";
  const isPhp = lesson.language === "php";
  const isDjango = lesson.language === "django";
  const isAspnet = lesson.language === "aspnet";
  const isTerminal = lesson.language === "terminal";
  const isPowershell = lesson.language === "powershell";
  const isGit = lesson.language === "git";
  const isDocker = lesson.language === "docker";
  const isK8s = lesson.language === "kubernetes";
  const isDart = lesson.language === "dart";
  const isFlutter = lesson.language === "flutter";
  const isSwift = lesson.language === "swift";
  const isSwiftui = lesson.language === "swiftui";
  const isKotlin = lesson.language === "kotlin";
  const isJava = lesson.language === "java";
  const isCsharp = lesson.language === "csharp";
  const isGo = lesson.language === "go";
  const isRuby = lesson.language === "ruby";
  const isLua = lesson.language === "lua";
  // PostgreSQL, R, Excel, Power BI and AI prompts (single-file, see lib/runner/extraLanguages.ts).
  const extra = extraLanguage(lesson.language);
  // Multi-file editors (one tab per file).
  const isMulti = jsLab?.runtime === "modules" || isNode || isNext || isAngular || isVue || isPhp || isDjango || isAspnet || isTerminal || isPowershell || isGit || isDocker || isK8s || isDart || isFlutter || isSwift || isSwiftui || isKotlin || isJava || isCsharp || isGo || isRuby || isLua;
  // Lessons with a Preview tab: React, React Native, HTML & CSS, Tailwind CSS, Next.js, Angular, Vue, Flutter and SwiftUI.
  const hasPreview = jsLab?.runtime === "browser" || isReact || isHtml || isTailwind || isNext || isAngular || isVue || isFlutter || isSwiftui;
  const hasTables = (isSql || !!extra?.previewTables) && lesson.setup_code.trim() !== "";
  const [tab, setTab] = useState<"tables" | "preview" | "console" | "tests">(
    hasTables ? "tables" : hasPreview ? "preview" : "console",
  );
  const preview = useRef<ReactPreviewHandle>(null);
  const [tables, setTables] = useState<TablePreview[] | { error: string } | null>(null);
  const [busy, setBusy] = useState<null | "run" | "submit">(null);
  const [failedSubmits, setFailedSubmits] = useState(0);
  const [showHint, setShowHint] = useState(false);
  const [reward, setReward] = useState<CompleteLessonResult | null>(null);
  const [serverError, setServerError] = useState<string | null>(null);
  // Quiz before the editor (theory + practice lessons with questions). Skipped once taken, or
  // when the learner turned quizzes off; "Quiz" in the editor bar reopens it.
  const quiz = lesson.quiz ?? [];
  const quizGate = useQuizGate(lesson.slug);
  const [quizDismissed, setQuizDismissed] = useState(false);
  const [quizForced, setQuizForced] = useState(false);
  const quizOpen = quiz.length > 0 && (quizForced || (quizGate !== "skip" && !quizDismissed));
  const closeQuiz = () => {
    setQuizForced(false);
    setQuizDismissed(true);
  };
  // Below lg there's no room for both columns: the learner switches between the lesson and the code.
  const [pane, setPane] = useState<"lesson" | "code">("lesson");
  const codeTab = useRef<HTMLButtonElement>(null);
  const execute = useCallback(
    (src: string, tests: LessonTest[]) =>
      (isJsLab || isReact || isNext || isAngular || isVue || isFlutter || isSwiftui) && preview.current
        ? preview.current.run(src, tests, lesson.setup_code)
        : extra
          ? extra.run(src, lesson.setup_code, tests)
          : isDart
          ? runDart(src, lesson.setup_code, tests)
          : isSwift
          ? runSwift(src, lesson.setup_code, tests)
          : isKotlin
          ? runKotlin(src, lesson.setup_code, tests)
          : isJava
          ? runJava(src, lesson.setup_code, tests)
          : isCsharp
          ? runCsharp(src, lesson.setup_code, tests)
          : isGo
          ? runGo(src, lesson.setup_code, tests)
          : isRuby
          ? runRuby(src, lesson.setup_code, tests)
          : isLua
          ? runLua(src, lesson.setup_code, tests)
          : isNode
          ? runNode(src, lesson.setup_code, tests)
          : isPhp
          ? runPhp(src, lesson.setup_code, tests)
          : isDjango
          ? runDjango(src, lesson.setup_code, tests)
          : isAspnet
          ? runAspnet(src, lesson.setup_code, tests)
          : isTerminal
          ? runTerminal(src, lesson.setup_code, tests)
          : isPowershell
          ? runPowershell(src, lesson.setup_code, tests)
          : isGit
          ? runGit(src, lesson.setup_code, tests)
          : isDocker
          ? runDocker(src, lesson.setup_code, tests)
          : isK8s
          ? runK8s(src, lesson.setup_code, tests)
          : isHtml
          ? Promise.resolve(runHtml(src, tests))
          : isTailwind
          ? Promise.resolve(runTailwind(src, tests))
          : isPython
          ? runPython(src, tests, lesson.setup_code)
          : isSql
            ? runSql(src, lesson.setup_code, tests)
            : isTs
              ? runTypeScript(src, tests)
              : runCode(src, tests),
    [isJsLab, isPython, isSql, isReact, isTs, isHtml, isTailwind, isNode, isPhp, isDjango, isAspnet, isTerminal, isPowershell, isGit, isDocker, isK8s, isDart, isFlutter, isSwift, isSwiftui, isKotlin, isJava, isCsharp, isGo, isRuby, isLua, isNext, isAngular, isVue, extra, lesson.setup_code],
  );

  // Python / Django (Pyodide), SQL (sql.js) and the TypeScript compiler load from a CDN: start as soon as the lesson opens.
  useEffect(() => {
    if (isPython) warmUpPython();
    if (isDjango) warmUpDjango();
    if (isSql) warmUpSql();
    if (isTs) warmUpTypeScript();
    extra?.warmUp?.();
  }, [isPython, isDjango, isSql, isTs, extra]);

  // SQL lessons: show the starting tables so learners know what they can query.
  useEffect(() => {
    if (!hasTables) return;
    let live = true;
    void (extra?.previewTables ?? previewTables)(lesson.setup_code).then((t) => {
      if (live) setTables(t);
    });
    return () => {
      live = false;
    };
  }, [hasTables, extra, lesson.setup_code]);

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
    setPane("code");
    try {
      const r = await execute(code, lesson.tests);
      setResult(r);
      setTab(hasPreview && !r.error && r.logs.length === 0 ? "preview" : "console");
    } catch (error) {
      setResult({ logs: [], error: error instanceof Error ? error.message : "Couldn't start the lesson runtime. Try again.", results: [] });
      setTab("console");
    } finally {
      setBusy(null);
    }
  }, [code, execute, hasPreview, lesson.tests]);

  // React lessons: console output from clicking around in the live preview.
  const appendLog = useCallback((line: string) => {
    setResult((r) => (r ? { ...r, logs: [...r.logs, line] } : r));
  }, []);
  const tabs = hasTables
    ? (["tables", "console", "tests"] as const)
    : hasPreview
      ? (["preview", "console", "tests"] as const)
      : (["console", "tests"] as const);

  const submit = useCallback(async () => {
    setBusy("submit");
    setPane("code");
    setServerError(null);
    let r: RunResult;
    try {
      r = await execute(code, lesson.tests);
    } catch (error) {
      setResult({ logs: [], error: error instanceof Error ? error.message : "Couldn't start the lesson runtime. Try again.", results: [] });
      setTab("console");
      setBusy(null);
      return;
    }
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
  }, [code, execute, lesson.id, lesson.tests]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
        if (quizOpen) return;
        e.preventDefault();
        if (!busy) {
          if (e.shiftKey) void submit();
          else void run();
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [busy, run, submit, quizOpen]);

  const passedCount = result?.results.filter((r) => r.passed).length ?? 0;
  // Announced to screen readers: run / submit progress and the outcome.
  const runStatus =
    busy === "run"
      ? "Running your code…"
      : busy === "submit"
        ? "Checking your solution…"
        : !result
          ? ""
          : result.error
            ? "Your code stopped with an error. See the Console tab."
            : result.results.length > 0
              ? `${passedCount} of ${result.results.length} ${lesson.kind === "project" ? "requirements" : "tests"} passing.`
              : "Run finished.";
  const isMastery = lesson.kind === "mastery";
  const isProject = lesson.kind === "project";

  return (
    <div className="flex h-dvh flex-col">
      {/* Top bar */}
      <header className="flex h-14 shrink-0 items-center gap-4 border-b border-line bg-panel px-4">
        <Link href="/" className="rounded-lg p-1.5 text-muted hover:bg-card hover:text-ink" aria-label="Back to journey">
          <X size={20} />
        </Link>
        <div className="flex min-w-0 flex-1 items-center gap-3">
          <span className="hidden truncate text-sm font-bold text-muted sm:block">{chapterTitle}</span>
          <div className="flex max-w-md flex-1 gap-1" aria-hidden>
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
        <span
          className={`rounded-full px-2.5 py-1 text-xs font-extrabold ${isProject ? "bg-amber text-[#3a2600]" : isMastery ? "bg-amber/25 text-[#e0a526]" : "bg-card-2 text-ink/80"}`}
        >
          {isProject ? "🏆 Final Project" : isMastery ? "Mastery Challenge" : "Theory + Practice"}
        </span>
      </header>

      {/* Lesson / code switch (small screens only) */}
      <div role="group" aria-label="Lesson view" className="flex shrink-0 border-b border-line bg-panel lg:hidden">
        {(["lesson", "code"] as const).map((p) => (
          <button
            key={p}
            ref={p === "code" ? codeTab : undefined}
            type="button"
            onClick={() => setPane(p)}
            aria-pressed={pane === p}
            className={`flex min-h-11 flex-1 items-center justify-center gap-1.5 border-b-2 text-sm font-extrabold ${
              pane === p ? "border-primary text-ink" : "border-transparent text-muted hover:text-ink"
            }`}
          >
            {p === "lesson" ? "Lesson" : quizOpen ? "Quiz" : "Code"}
            {p === "lesson" && lesson.hint && failedSubmits >= 2 && !showHint && (
              <span className="flex items-center gap-1 text-xs text-gem">
                <Lightbulb size={13} aria-hidden /> Hint
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Small screens stack both panes in one cell and hide one with `invisible`, so the editor and live previews keep their size. */}
      <main id="main-content" className="grid min-h-0 flex-1 grid-cols-1 grid-rows-[minmax(0,1fr)] lg:grid-cols-[minmax(340px,1fr)_minmax(0,1.25fr)]">
        {/* Theory + task */}
        <section className={`min-h-0 overflow-y-auto border-line p-5 max-lg:col-start-1 max-lg:row-start-1 sm:p-8 lg:border-r ${pane === "lesson" ? "" : "max-lg:invisible"}`}>
          <div className="mx-auto max-w-2xl">
            {isProject && (
              <p className="mb-2 inline-flex items-center gap-1.5 rounded-full bg-amber/20 px-3 py-1 text-xs font-extrabold uppercase tracking-wider text-[#e0a526]">
                🏆 Level test · pass every requirement to complete the level
              </p>
            )}
            {isMastery && (
              <p className="mb-2 inline-flex items-center gap-1.5 rounded-full bg-amber/20 px-3 py-1 text-xs font-extrabold uppercase tracking-wider text-[#e0a526]">
                <Lightbulb size={13} /> Challenge · pure coding, no new theory
              </p>
            )}
            <h1 className="text-2xl font-black">{lesson.title}</h1>
            {completed && (
              <p className="mt-2 inline-flex items-center gap-1 rounded-md bg-success-soft px-2 py-1 text-xs font-bold text-success">
                <Check size={13} /> Completed — practice as much as you like
              </p>
            )}
            {isMastery ? (
              // A mastery lesson is coding practice on what the chapter taught: the short
              // scenario and the task read as one challenge, with no theory section.
              <div className="mt-4 rounded-xl border border-amber/50 bg-amber/5 p-4">
                <Markdown>{lesson.theory_md}</Markdown>
                <Markdown className="mt-3">{lesson.task_md}</Markdown>
              </div>
            ) : (
              <>
                <Markdown className="mt-3">{lesson.theory_md}</Markdown>

                <div className={`mt-6 rounded-xl border p-4 ${isProject ? "border-amber/60 bg-amber/10" : "border-primary/40 bg-primary-soft/40"}`}>
                  <p className={`text-xs font-extrabold uppercase tracking-wider ${isProject ? "text-[#e0a526]" : "text-primary"}`}>
                    {isProject ? "Project requirements" : "Your task"}
                  </p>
                  <Markdown className="mt-1">{lesson.task_md}</Markdown>
                </div>
              </>
            )}

            {isProject && (
              <div className="mt-4 rounded-xl border border-line p-4">
                <p className="text-xs font-extrabold uppercase tracking-wider text-muted">Checklist · checked when you submit</p>
                <ul className="mt-2 space-y-1.5 text-sm">
                  {lesson.tests.map((t, i) => {
                    const r = result?.results[i];
                    return (
                      <li key={i} className="flex gap-2">
                        {r ? (
                          r.passed ? (
                            <Check size={16} className="mt-0.5 shrink-0 text-success" />
                          ) : (
                            <CircleX size={16} className="mt-0.5 shrink-0 text-red-400" />
                          )
                        ) : (
                          <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-line-2" />
                        )}
                        <span className={r && !r.passed ? "text-red-200" : "text-ink/90"}>{t.name}</span>
                      </li>
                    );
                  })}
                </ul>
              </div>
            )}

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
                      failedSubmits >= 2 ? "border-gem/60 text-gem motion-safe:animate-pulse" : ""
                    }`}
                  >
                    <Lightbulb size={15} /> {failedSubmits >= 2 ? "Stuck? Show a hint" : "Show hint"}
                  </button>
                )}
              </div>
            )}

            <button
              type="button"
              onClick={() => {
                setPane("code");
                codeTab.current?.focus();
              }}
              className="btn-3d mt-6 w-full rounded-xl bg-primary-strong py-3 text-sm font-black tracking-wide text-white lg:hidden"
            >
              {quizOpen ? "GO TO THE QUIZ" : "GO TO THE CODE"}
            </button>
          </div>
        </section>

        {/* Editor + output */}
        <section className={`relative flex min-h-0 min-w-0 flex-col max-lg:col-start-1 max-lg:row-start-1 ${quizOpen ? "overflow-hidden" : "max-lg:overflow-y-auto"} ${pane === "code" ? "" : "max-lg:invisible"}`}>
          {quizOpen && (
            <div className="absolute inset-0 z-20 bg-bg">
              {quizGate === "pending" && !quizForced ? null : (
                <LessonQuiz
                  quiz={quiz}
                  onSkip={closeQuiz}
                  onAlwaysSkip={() => {
                    setSkipQuizzes(true);
                    closeQuiz();
                  }}
                  onFinish={() => {
                    markQuizDone(lesson.slug);
                    closeQuiz();
                  }}
                />
              )}
            </div>
          )}
          <div inert={quizOpen} className="flex items-center justify-between border-b border-line bg-panel px-4 py-2">
            <span className="font-mono text-xs text-muted">{extra ? extra.file : isPython ? "main.py" : isSql ? "query.sql" : isReact ? "App.jsx" : isTs ? "main.ts" : isHtml || isTailwind ? "index.html" : isNext ? "Next.js project" : isAngular ? "Angular project" : isVue ? "Vue project" : isPhp ? "PHP project" : isDjango ? "Django project" : isAspnet ? "ASP.NET Core project" : isTerminal ? "Terminal workspace" : isPowershell ? "PowerShell workspace" : isGit ? "Git repository" : isDocker ? "Docker workspace" : isK8s ? "Kubernetes cluster" : isDart ? "Dart project" : isFlutter ? "Flutter app" : isSwift ? "Swift project" : isSwiftui ? "SwiftUI app" : isKotlin ? "Kotlin project" : isJava ? "Java project" : isCsharp ? "C# project" : isGo ? "Go project" : isRuby ? "Ruby project" : isLua ? "Lua project" : isNode ? "Node.js project" : "main.js"}</span>
            <span className="flex items-center gap-1">
            {quiz.length > 0 && (
              <button
                type="button"
                onClick={() => setQuizForced(true)}
                className="flex items-center gap-1 rounded-md px-2 py-1 text-xs font-bold text-muted hover:bg-card hover:text-ink"
              >
                <ListChecks size={13} /> Quiz
              </button>
            )}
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
            </span>
          </div>

          <div inert={quizOpen} className="min-h-[240px] flex-1 overflow-hidden">
            {isMulti ? (
              <MultiFileEditor
                value={code}
                onChange={setCode}
                language={isNext ? "nextjs" : isAngular ? "angular" : isVue ? "vue" : isPhp ? "php" : isDjango ? "django" : isAspnet ? "aspnet" : isTerminal ? "terminal" : isPowershell ? "powershell" : isGit ? "git" : isDocker ? "docker" : isK8s ? "kubernetes" : isDart ? "dart" : isFlutter ? "flutter" : isSwift ? "swift" : isSwiftui ? "swiftui" : isKotlin ? "kotlin" : isJava ? "java" : isCsharp ? "csharp" : isGo ? "go" : isRuby ? "ruby" : isLua ? "lua" : "node"}
                setup={isJsLab ? "" : lesson.setup_code}
                starter={lesson.starter_code}
              />
            ) : (
              <CodeEditor value={code} onChange={setCode} language={lesson.language} markers={result?.markers} />
            )}
          </div>

          <div inert={quizOpen} className={`flex ${isNative || isFlutter || isSwiftui ? "h-[56%]" : isHtml || isTailwind || isNext || isAngular || isVue ? "h-[52%]" : isReact ? "h-[46%]" : "h-[38%]"} min-h-[190px] flex-col border-t border-line bg-panel`}>
            <div className="flex flex-wrap items-center gap-x-1 border-b border-line px-2">
              {tabs.map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setTab(t)}
                  aria-pressed={tab === t}
                  className={`whitespace-nowrap border-b-2 px-3 py-2 text-xs font-extrabold uppercase tabular-nums tracking-wide ${
                    tab === t ? "border-primary text-ink" : "border-transparent text-muted hover:text-ink"
                  }`}
                >
                  {t === "tables" ? "Tables" : t === "preview" ? "Preview" : t === "console" ? "Console" : `${isProject ? "Requirements" : "Tests"}${result ? ` ${passedCount}/${result.results.length}` : ""}`}
                </button>
              ))}
              <p className="sr-only" role="status">
                {runStatus}
              </p>
              <div className="ml-auto flex gap-2 py-1.5">
                <button
                  type="button"
                  onClick={run}
                  disabled={!!busy}
                  title="Run (Ctrl+Enter)"
                  className="btn-3d flex items-center gap-1.5 rounded-lg bg-card-2 px-4 py-1.5 text-sm font-extrabold text-ink disabled:opacity-60"
                >
                  {busy === "run" ? <Loader2 size={15} className="motion-safe:animate-spin" /> : <Play size={15} />} Run
                </button>
                <button
                  type="button"
                  onClick={submit}
                  disabled={!!busy}
                  title="Submit (Ctrl+Shift+Enter)"
                  className="btn-3d flex items-center gap-1.5 rounded-lg bg-success px-4 py-1.5 text-sm font-extrabold text-white disabled:opacity-60"
                >
                  {busy === "submit" ? <Loader2 size={15} className="motion-safe:animate-spin" /> : <Send size={15} />} Submit
                </button>
              </div>
            </div>

            {(isJsLab || isReact || isNext || isAngular || isVue || isFlutter || isSwiftui) && (
              <div className={`min-h-0 flex-1 p-2 ${tab === "preview" ? "" : "hidden"}`}>
                <ReactPreview ref={preview} onLog={appendLog} javascript={isJsLab} native={isNative} next={isNext} angular={isAngular} vue={isVue} flutter={isFlutter} swiftui={isSwiftui} />
              </div>
            )}
            {(isHtml || isTailwind) && (
              <div className={`min-h-0 flex-1 p-2 ${tab === "preview" ? "" : "hidden"}`}>
                <HtmlPreview code={code} tailwind={isTailwind} />
              </div>
            )}
            <div className={`min-h-0 flex-1 overflow-y-auto p-3 font-mono text-[13px] ${tab === "preview" ? "hidden" : ""}`}>
              {serverError && (
                <p role="alert" className="mb-2 text-red-300">
                  Couldn&apos;t save your progress: {serverError}
                </p>
              )}
              {tab === "preview" ? null : tab === "tables" ? (
                <TablesView tables={tables} />
              ) : tab === "console" ? (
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
                  <p className="text-faint">
                    Press Run to see your output. Submit checks your solution.
                    {isPython && " Python loads the first time you run code, which takes a few seconds."}
                    {hasTables && " The Tables tab shows the data your query starts with."}
                    {isReact && " Your App component appears in the Preview tab."}
                    {isHtml && " Your page updates live in the Preview tab as you type. CSS problems (like a missing }) show here."}
                    {isTailwind && " Your Tailwind styles compile and update live in the Preview tab as you type."}
                    {isTs && " Your code is type-checked first: type errors show here with their line number."}
                    {isNode && " Your program runs like `node index.js`. Servers you start can be called by the tests."}
                    {isNext && " Your app appears in the Preview tab. Output from Server Components is marked [server]."}
                    {isAngular && " Your Angular app appears in the Preview tab."}
                    {isVue && " Your Vue app appears in the Preview tab."}
                    {isPhp && " Your PHP script runs like `php index.php`. Routes can be tested by the lesson checks."}
                    {isDjango && " Django runs on Python (first run downloads Pyodide). Models, templates, forms & views are tested automatically."}
                    {isAspnet && " Your ASP.NET Core (C#) app compiles and handles Minimal API, Controller & DI requests."}
                    {isTerminal && " Your shell script runs in a sandboxed POSIX filesystem with standard CLI utilities."}
                    {isPowershell && " Your PowerShell script runs in a sandboxed object pipeline with cmdlets & virtual files."}
                    {isGit && " Your Git commands run against a sandboxed repository with branches, commits, stashes & remotes."}
                    {isDocker && " Dockerfiles, Compose files & CLI commands run against a sandboxed container daemon."}
                    {isK8s && " Kubernetes YAML manifests & kubectl commands reconcile against a sandboxed cluster."}
                    {isDart && " Your Dart program runs from main() in a sandboxed Dart 3 runtime."}
                    {isFlutter && " Your Flutter widget tree renders inside the mobile Preview tab with interactive state."}
                    {isSwift && " Your Swift program runs in a sandboxed Swift runtime."}
                    {isSwiftui && " Your SwiftUI ContentView renders inside the mobile Preview tab with live @State updates."}
                    {isKotlin && " Your Kotlin program runs in a sandboxed Kotlin runtime."}
                    {isJava && " Your Java program runs in a sandboxed Java runtime."}
                    {isCsharp && " Your C# program runs in a sandboxed C# runtime."}
                    {isGo && " Your Go program runs in a sandboxed Go runtime."}
                    {isRuby && " Your Ruby program runs in a sandboxed Ruby runtime."}
                    {isLua && " Your Lua script runs in a sandboxed Lua runtime."}
                    {extra?.note}
                  </p>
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
      </main>

      {reward && <RewardModal reward={reward} nextSlug={nextSlug} onClose={() => setReward(null)} />}
    </div>
  );
}

function TablesView({ tables }: { tables: TablePreview[] | { error: string } | null }) {
  if (!tables) {
    return (
      <p className="flex items-center gap-2 text-faint">
        <Loader2 size={14} className="motion-safe:animate-spin" /> Loading tables…
      </p>
    );
  }
  if ("error" in tables) return <p className="text-red-300">{tables.error}</p>;
  if (tables.length === 0) return <p className="text-faint">This lesson starts with an empty database.</p>;
  return (
    <div className="space-y-4">
      {tables.map((t) => (
        <div key={t.name}>
          <p className="mb-1 flex items-center gap-1.5 font-sans text-xs font-extrabold uppercase tracking-wide text-muted">
            <Table2 size={14} /> {t.name}
            <span className="font-bold normal-case tracking-normal text-faint">
              · {t.values.length} {t.values.length === 1 ? "row" : "rows"}
            </span>
          </p>
          <div className="overflow-x-auto rounded-lg border border-line">
            <table className="w-full text-left text-xs">
              <thead className="bg-card-2 text-muted">
                <tr>
                  {t.columns.map((c) => (
                    <th key={c} className="whitespace-nowrap px-2.5 py-1.5 font-bold">
                      {c}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {t.values.map((row, i) => (
                  <tr key={i} className="border-t border-line">
                    {row.map((v, j) => (
                      <td key={j} className={`whitespace-nowrap px-2.5 py-1 ${v === "NULL" ? "italic text-faint" : "text-ink"}`}>
                        {v}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ))}
    </div>
  );
}
