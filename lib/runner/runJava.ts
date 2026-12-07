import type { LessonTest, RunResult } from "./harness";
import { splitFiles, DEFAULT_FILE } from "./files";
import { JAVA_RUNNER } from "./javaHarness";
import { runWorkerSandbox } from "./runWorker";

/** Runs a Java lesson inside a sandboxed Web Worker. */
export function runJava(code: string, setup: string, tests: LessonTest[]): Promise<RunResult> {
  const learner = splitFiles(code, DEFAULT_FILE.java);
  const fixtures = setup.trim() ? splitFiles(setup, "Models.java") : [];
  return runWorkerSandbox("java", JAVA_RUNNER, "__cq_java_run", [...learner, ...fixtures], code, tests);
}
