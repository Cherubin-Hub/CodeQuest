import type { LessonTest, RunResult } from "./harness";
import { makeHtmlRunner } from "./htmlHarness";

let runner: ((code: string, tests: LessonTest[]) => RunResult) | null = null;

/**
 * Checks an HTML & CSS lesson. DOMParser builds an inert document (no scripts run, nothing loads),
 * so this is safe and instant on the main thread. The page itself renders in HtmlPreview.
 */
export function runHtml(code: string, tests: LessonTest[]): RunResult {
  runner ??= makeHtmlRunner((src) => new DOMParser().parseFromString(src, "text/html"));
  try {
    return runner(code, tests);
  } catch (e) {
    return { logs: [], error: String((e as Error)?.message ?? e), results: tests.map((t) => ({ name: t.name, passed: false })) };
  }
}
