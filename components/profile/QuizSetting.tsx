"use client";

import { setSkipQuizzes, useSkipQuizzes } from "@/lib/quizPrefs";

/** Switch for the quiz shown before coding in theory + practice lessons (saved on this device). */
export function QuizSetting() {
  const skip = useSkipQuizzes();
  const on = skip === false;
  return (
    <label className="flex max-w-sm cursor-pointer items-center justify-between gap-4 rounded-xl border border-line bg-sunken px-4 py-3">
      <span>
        <span className="block text-sm font-bold">Quiz before coding</span>
        <span className="block text-xs text-muted">Up to 5 questions on the lesson before the editor opens.</span>
      </span>
      <input
        type="checkbox"
        role="switch"
        aria-label="Quiz before coding"
        className="peer sr-only"
        checked={on}
        disabled={skip === null}
        onChange={(e) => setSkipQuizzes(!e.target.checked)}
      />
      <span
        aria-hidden
        className={`relative h-6 w-11 shrink-0 rounded-full transition-colors peer-focus-visible:ring-2 peer-focus-visible:ring-primary ${on ? "bg-success" : "bg-line-2"}`}
      >
        <span className={`absolute left-0.5 top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform ${on ? "translate-x-5" : ""}`} />
      </span>
    </label>
  );
}
