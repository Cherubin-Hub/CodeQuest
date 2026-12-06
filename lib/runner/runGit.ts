import type { LessonTest, RunResult } from "./harness";
import { splitFiles, DEFAULT_FILE } from "./files";
import { GIT_RUNNER } from "./gitHarness";
import { runWorkerSandbox } from "./runWorker";

/** Runs a Git lesson inside a sandboxed virtual-repo Web Worker. */
export function runGit(code: string, setup: string, tests: LessonTest[]): Promise<RunResult> {
  const learner = splitFiles(code, DEFAULT_FILE.git);
  const fixtures = setup.trim() ? splitFiles(setup, ".cq-setup.sh") : [];
  return runWorkerSandbox("git", GIT_RUNNER, "__cq_git_run", [...learner, ...fixtures], code, tests);
}
