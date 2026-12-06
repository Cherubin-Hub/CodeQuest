import type { LessonTest, RunResult } from "./harness";
import { splitFiles, DEFAULT_FILE } from "./files";
import { DOCKER_RUNNER } from "./dockerHarness";
import { runWorkerSandbox } from "./runWorker";

/** Runs a Docker (Dockerfile, Compose, CLI) lesson inside a sandboxed Web Worker. */
export function runDocker(code: string, setup: string, tests: LessonTest[]): Promise<RunResult> {
  const learner = splitFiles(code, DEFAULT_FILE.docker);
  const fixtures = setup.trim() ? splitFiles(setup, ".cq-setup.sh") : [];
  return runWorkerSandbox("docker", DOCKER_RUNNER, "__cq_docker_run", [...learner, ...fixtures], code, tests);
}
