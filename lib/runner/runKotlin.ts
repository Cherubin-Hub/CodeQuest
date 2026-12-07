import type { LessonTest, RunResult } from "./harness";
import { splitFiles, DEFAULT_FILE } from "./files";
import { KOTLIN_RUNNER } from "./kotlinHarness";
import { runWorkerSandbox } from "./runWorker";

/** Runs a Kotlin lesson inside a sandboxed Web Worker. */
export function runKotlin(code: string, setup: string, tests: LessonTest[]): Promise<RunResult> {
  const learner = splitFiles(code, DEFAULT_FILE.kotlin);
  const fixtures = setup.trim() ? splitFiles(setup, "Models.kt") : [];
  return runWorkerSandbox("kotlin", KOTLIN_RUNNER, "__cq_kotlin_run", [...learner, ...fixtures], code, tests);
}
