import type { LessonTest, RunResult } from "./harness";
import { splitFiles, DEFAULT_FILE } from "./files";
import { POWERSHELL_RUNNER } from "./powershellHarness";
import { runWorkerSandbox } from "./runWorker";

/** Runs a PowerShell lesson inside a sandboxed Web Worker. */
export function runPowershell(code: string, setup: string, tests: LessonTest[]): Promise<RunResult> {
  const learner = splitFiles(code, DEFAULT_FILE.powershell);
  const fixtures = setup.trim() ? splitFiles(setup, "data.txt") : [];
  return runWorkerSandbox("powershell", POWERSHELL_RUNNER, "__cq_ps_run", [...learner, ...fixtures], code, tests);
}
