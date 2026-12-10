import type { LessonTest, RunResult } from "./harness";
import { POWERBI_RUNNER } from "./powerbiHarness";
import { runWorkerSandbox } from "./runWorker";
import { extraLessonFiles } from "./extraFiles";

/** Runs a Power BI (DAX) lesson inside a sandboxed Web Worker. */
export function runPowerbi(code: string, setup: string, tests: LessonTest[]): Promise<RunResult> {
  return runWorkerSandbox("powerbi", POWERBI_RUNNER, "__cq_powerbi_run", extraLessonFiles("powerbi", code, setup), code, tests);
}
