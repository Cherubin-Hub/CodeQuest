import type { LessonTest, RunResult } from "./harness";
import { splitFiles, DEFAULT_FILE } from "./files";
import { SWIFT_RUNNER } from "./swiftHarness";
import { runWorkerSandbox } from "./runWorker";

/** Runs a Swift lesson inside a sandboxed Web Worker. */
export function runSwift(code: string, setup: string, tests: LessonTest[]): Promise<RunResult> {
  const learner = splitFiles(code, DEFAULT_FILE.swift);
  const fixtures = setup.trim() ? splitFiles(setup, "Models.swift") : [];
  return runWorkerSandbox("swift", SWIFT_RUNNER, "__cq_swift_run", [...learner, ...fixtures], code, tests);
}
