import type { LessonTest, RunResult } from "./harness";
import { makeTailwindRunner } from "./tailwindHarness";

let runner: ((code: string, tests: LessonTest[]) => RunResult) | null = null;

/** Checks a Tailwind CSS lesson using DOMParser + compiled utility & @theme/@apply CSS. */
export function runTailwind(code: string, tests: LessonTest[]): RunResult {
  runner ??= makeTailwindRunner((src) => new DOMParser().parseFromString(src, "text/html"));
  try {
    return runner(code, tests);
  } catch (e) {
    return { logs: [], error: String((e as Error)?.message ?? e), results: tests.map((t) => ({ name: t.name, passed: false })) };
  }
}
