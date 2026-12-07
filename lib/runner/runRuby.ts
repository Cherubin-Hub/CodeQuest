import type { LessonTest, RunResult } from "./harness";
import { splitFiles, DEFAULT_FILE } from "./files";
import { RUBY_RUNNER } from "./rubyHarness";
import { runWorkerSandbox } from "./runWorker";

/** Runs a Ruby lesson inside a sandboxed Web Worker. */
export function runRuby(code: string, setup: string, tests: LessonTest[]): Promise<RunResult> {
  const learner = splitFiles(code, DEFAULT_FILE.ruby);
  const fixtures = setup.trim() ? splitFiles(setup, "models.rb") : [];
  return runWorkerSandbox("ruby", RUBY_RUNNER, "__cq_ruby_run", [...learner, ...fixtures], code, tests);
}
