import type { LessonTest, RunResult } from "./harness";
import { splitFiles, DEFAULT_FILE } from "./files";
import { K8S_RUNNER } from "./k8sHarness";
import { runWorkerSandbox } from "./runWorker";

/** Runs a Kubernetes (YAML manifests & kubectl) lesson inside a sandboxed Web Worker. */
export function runK8s(code: string, setup: string, tests: LessonTest[]): Promise<RunResult> {
  const learner = splitFiles(code, DEFAULT_FILE.kubernetes);
  const fixtures = setup.trim() ? splitFiles(setup, ".cq-setup.sh") : [];
  return runWorkerSandbox("kubernetes", K8S_RUNNER, "__cq_k8s_run", [...learner, ...fixtures], code, tests);
}
