import type { LessonTest, RunResult } from "./harness";
import { R_RUNNER } from "./rHarness";
import { runWorkerSandbox } from "./runWorker";
import { extraLessonFiles } from "./extraFiles";

/** Runs an R lesson inside a sandboxed Web Worker. */
export function runR(code: string, setup: string, tests: LessonTest[]): Promise<RunResult> {
  return runWorkerSandbox("r", R_RUNNER, "__cq_r_run", extraLessonFiles("r", code, setup), code, tests);
}
