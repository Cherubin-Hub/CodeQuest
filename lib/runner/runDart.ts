import type { LessonTest, RunResult } from "./harness";
import { splitFiles, DEFAULT_FILE } from "./files";
import { DART_RUNNER } from "./dartHarness";
import { runWorkerSandbox } from "./runWorker";

/** Runs a Dart lesson inside a sandboxed Web Worker. */
export function runDart(code: string, setup: string, tests: LessonTest[]): Promise<RunResult> {
  const learner = splitFiles(code, DEFAULT_FILE.dart);
  const fixtures = setup.trim() ? splitFiles(setup, "lib/data.dart") : [];
  return runWorkerSandbox("dart", DART_RUNNER, "__cq_dart_run", [...learner, ...fixtures], code, tests);
}
