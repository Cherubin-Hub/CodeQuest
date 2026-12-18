"use client";

import { useState } from "react";
import { Check, CircleX, ListChecks, RotateCcw } from "lucide-react";
import { Markdown } from "@/components/ui/Markdown";
import type { QuizQuestion } from "@/lib/types";

type Step = "ready" | "results" | number;

/**
 * The quiz shown before the code editor in theory + practice lessons: up to 5 multiple-choice
 * questions on the theory, one at a time, each explained after answering.
 */
export function LessonQuiz({
  quiz,
  onSkip,
  onAlwaysSkip,
  onFinish,
}: {
  quiz: QuizQuestion[];
  onSkip: () => void;
  onAlwaysSkip: () => void;
  onFinish: () => void;
}) {
  const [step, setStep] = useState<Step>("ready");
  const [picked, setPicked] = useState<number | null>(null);
  const [checked, setChecked] = useState(false);
  const [score, setScore] = useState(0);

  const start = () => {
    setStep(0);
    setPicked(null);
    setChecked(false);
    setScore(0);
  };

  if (step === "ready") {
    return (
      <Panel>
        <span className="grid h-14 w-14 place-items-center rounded-2xl bg-primary-soft text-primary" aria-hidden>
          <ListChecks size={28} />
        </span>
        <h2 className="mt-4 text-2xl font-black">Ready to start the quiz?</h2>
        <p className="mt-1 text-sm text-muted">
          {quiz.length} quick {quiz.length === 1 ? "question" : "questions"} on the lesson, so you know what you&apos;re doing before you code.
        </p>
        <div className="mt-6 grid w-full max-w-xs gap-3">
          <button type="button" onClick={start} className="btn-3d rounded-xl bg-primary-strong py-3 text-sm font-black tracking-wide text-white">
            START QUIZ
          </button>
          <button
            type="button"
            onClick={onSkip}
            className="rounded-xl border-2 border-line-2 py-2.5 text-sm font-black tracking-wide text-primary hover:bg-card"
          >
            SKIP QUIZ
          </button>
        </div>
        <button type="button" onClick={onAlwaysSkip} className="mt-5 text-sm font-bold text-muted underline underline-offset-2 hover:text-ink">
          Always skip quizzes
        </button>
        <p className="mt-1 text-xs text-faint">You can turn quizzes back on in your Profile.</p>
      </Panel>
    );
  }

  if (step === "results") {
    const perfect = score === quiz.length;
    return (
      <Panel>
        <span className="text-5xl" aria-hidden>
          {perfect ? "🎉" : score >= quiz.length / 2 ? "👍" : "📖"}
        </span>
        <h2 className="mt-3 text-2xl font-black">
          {score}/{quiz.length} correct
        </h2>
        <p className="mt-1 max-w-sm text-sm text-muted">
          {perfect
            ? "You've got it. Time to write the code."
            : "Have another look at the lesson on the left for the ones you missed, then try the code."}
        </p>
        <div className="mt-6 grid w-full max-w-xs gap-3">
          <button type="button" onClick={onFinish} className="btn-3d rounded-xl bg-success py-3 text-sm font-black tracking-wide text-white">
            START CODING
          </button>
          <button
            type="button"
            onClick={start}
            className="flex items-center justify-center gap-1.5 rounded-xl border-2 border-line-2 py-2.5 text-sm font-black tracking-wide text-primary hover:bg-card"
          >
            <RotateCcw size={15} /> RETRY QUIZ
          </button>
        </div>
      </Panel>
    );
  }

  const q = quiz[step];
  const last = step === quiz.length - 1;
  const correct = picked === q.answer;

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="flex items-center gap-3 border-b border-line bg-panel px-4 py-2">
        <span className="text-xs font-extrabold uppercase tabular-nums tracking-wider text-muted">
          Question {step + 1} of {quiz.length}
        </span>
        <div className="flex flex-1 gap-1" aria-hidden>
          {quiz.map((_, i) => (
            <span key={i} className={`h-1.5 flex-1 rounded-full ${i < step ? "bg-success" : i === step ? "bg-primary" : "bg-line"}`} />
          ))}
        </div>
        <button type="button" onClick={onSkip} className="text-xs font-bold text-muted hover:text-ink">
          Skip
        </button>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto p-5 sm:p-8">
        <div className="mx-auto max-w-xl">
          <Markdown className="text-lg font-bold">{q.question}</Markdown>
          <ul className="mt-5 space-y-2.5" role="radiogroup" aria-label="Choices">
            {q.choices.map((c, i) => {
              const state = !checked ? (picked === i ? "picked" : "") : i === q.answer ? "right" : picked === i ? "wrong" : "";
              return (
                <li key={i}>
                  <button
                    type="button"
                    role="radio"
                    aria-checked={picked === i}
                    disabled={checked}
                    onClick={() => setPicked(i)}
                    className={`flex w-full items-center gap-3 rounded-xl border-2 px-4 py-3 text-left transition-colors ${
                      state === "right"
                        ? "border-success bg-success/10"
                        : state === "wrong"
                          ? "border-red-400 bg-red-400/10"
                          : state === "picked"
                            ? "border-primary bg-primary-soft"
                            : "border-line bg-card hover:border-line-2"
                    } ${checked ? "cursor-default" : ""}`}
                  >
                    <span
                      className={`grid h-7 w-7 shrink-0 place-items-center rounded-lg text-xs font-black ${
                        state === "right" ? "bg-success text-white" : state === "wrong" ? "bg-red-400 text-white" : state === "picked" ? "bg-primary text-white" : "bg-card-2 text-muted"
                      }`}
                    >
                      {state === "right" ? <Check size={15} strokeWidth={3} /> : state === "wrong" ? <CircleX size={15} /> : String.fromCharCode(65 + i)}
                    </span>
                    <Markdown className="min-w-0 flex-1 [&_p]:m-0">{c}</Markdown>
                  </button>
                </li>
              );
            })}
          </ul>

          {checked && (
            <div className={`mt-5 rounded-xl border-l-4 p-4 ${correct ? "border-success bg-success/10" : "border-red-400 bg-red-400/10"}`} role="status">
              <p className={`font-black ${correct ? "text-success" : "text-red-300"}`}>{correct ? "Correct!" : "Not quite."}</p>
              {q.explain && <Markdown className="mt-1 text-sm">{q.explain}</Markdown>}
            </div>
          )}
        </div>
      </div>

      <div className="flex justify-end border-t border-line bg-panel px-4 py-3">
        {!checked ? (
          <button
            type="button"
            disabled={picked === null}
            onClick={() => {
              setChecked(true);
              if (picked === q.answer) setScore((s) => s + 1);
            }}
            className="btn-3d rounded-xl bg-primary-strong px-8 py-2.5 text-sm font-black tracking-wide text-white disabled:opacity-50"
          >
            CHECK
          </button>
        ) : (
          <button
            type="button"
            onClick={() => {
              setPicked(null);
              setChecked(false);
              setStep(last ? "results" : step + 1);
            }}
            className="btn-3d rounded-xl bg-primary-strong px-8 py-2.5 text-sm font-black tracking-wide text-white"
          >
            {last ? "SEE RESULTS" : "NEXT"}
          </button>
        )}
      </div>
    </div>
  );
}

function Panel({ children }: { children: React.ReactNode }) {
  return <div className="flex h-full flex-col items-center justify-center overflow-y-auto p-6 text-center">{children}</div>;
}
