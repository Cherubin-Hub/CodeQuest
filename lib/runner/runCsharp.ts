import type { LessonTest, RunResult } from "./harness";
import { splitFiles, DEFAULT_FILE } from "./files";
import { CSHARP_RUNNER } from "./csharpHarness";
import { runWorkerSandbox } from "./runWorker";

/** Runs a C# lesson inside a sandboxed Web Worker. */
export function runCsharp(code: string, setup: string, tests: LessonTest[]): Promise<RunResult> {
  const learner = splitFiles(code, DEFAULT_FILE.csharp);
  const fixtures = setup.trim() ? splitFiles(setup, "Models.cs") : [];
  return runWorkerSandbox("csharp", CSHARP_RUNNER, "__cq_csharp_run", [...learner, ...fixtures], code, tests);
}
