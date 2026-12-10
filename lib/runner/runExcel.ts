import type { LessonTest, RunResult } from "./harness";
import { EXCEL_RUNNER } from "./excelHarness";
import { runWorkerSandbox } from "./runWorker";
import { extraLessonFiles } from "./extraFiles";

/** Runs an Excel lesson inside a sandboxed Web Worker. */
export function runExcel(code: string, setup: string, tests: LessonTest[]): Promise<RunResult> {
  return runWorkerSandbox("excel", EXCEL_RUNNER, "__cq_excel_run", extraLessonFiles("excel", code, setup), code, tests);
}
