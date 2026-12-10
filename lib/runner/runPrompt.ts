import type { LessonTest, RunResult } from "./harness";
import { PROMPT_RUNNER } from "./promptHarness";
import { runWorkerSandbox } from "./runWorker";
import { extraLessonFiles } from "./extraFiles";

/** Runs an AI prompt lesson inside a sandboxed Web Worker. */
export function runPrompt(code: string, setup: string, tests: LessonTest[]): Promise<RunResult> {
  return runWorkerSandbox("prompt", PROMPT_RUNNER, "__cq_prompt_run", extraLessonFiles("prompt", code, setup), code, tests);
}
