import type { LessonTest, RunResult } from "./harness";
import { splitFiles, DEFAULT_FILE } from "./files";
import { GO_RUNNER } from "./goHarness";
import { runWorkerSandbox } from "./runWorker";

/** Runs a Go lesson inside a sandboxed Web Worker. */
export function runGo(code: string, setup: string, tests: LessonTest[]): Promise<RunResult> {
  const learner = splitFiles(code, DEFAULT_FILE.go);
  const fixtures = setup.trim() ? splitFiles(setup, "models.go") : [];
  return runWorkerSandbox("go", GO_RUNNER, "__cq_go_run", [...learner, ...fixtures], code, tests);
}
