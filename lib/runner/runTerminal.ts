import type { LessonTest, RunResult } from "./harness";
import { splitFiles, DEFAULT_FILE } from "./files";
import { TERMINAL_RUNNER } from "./terminalHarness";
import { runWorkerSandbox } from "./runWorker";

/** Runs a Terminal (POSIX shell) lesson inside a sandboxed Web Worker. */
export function runTerminal(code: string, setup: string, tests: LessonTest[]): Promise<RunResult> {
  const learner = splitFiles(code, DEFAULT_FILE.terminal);
  const fixtures = setup.trim() ? splitFiles(setup, "data.txt") : [];
  return runWorkerSandbox("terminal", TERMINAL_RUNNER, "__cq_terminal_run", [...learner, ...fixtures], code, tests);
}
