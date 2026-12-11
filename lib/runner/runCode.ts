import { RUNNER_SOURCE, type LessonTest, type RunResult } from "./harness";

const TIMEOUT_MS = 3000;

// Runs inside a throwaway worker: strip network/script loading before user code executes.
const WORKER_SOURCE = `
${RUNNER_SOURCE}
(function () {
  var block = ["fetch", "XMLHttpRequest", "WebSocket", "EventSource", "importScripts", "indexedDB", "caches", "BroadcastChannel"];
  for (var i = 0; i < block.length; i++) {
    try { Object.defineProperty(self, block[i], { value: undefined, configurable: false, writable: false }); } catch (e) {}
  }
})();
self.onmessage = async function (e) {
  var result;
  try { result = await __runLesson(e.data.code, e.data.tests, true); }
  catch (err) { result = { logs: [], error: String(err), results: [] }; }
  self.postMessage(result);
};
`;

let workerUrl: string | null = null;

function getWorkerUrl() {
  if (!workerUrl) {
    workerUrl = URL.createObjectURL(new Blob([WORKER_SOURCE], { type: "text/javascript" }));
  }
  return workerUrl;
}

/** Runs learner code in a fresh, sandboxed Web Worker with a hard timeout. */
export function runCode(code: string, tests: LessonTest[]): Promise<RunResult> {
  return new Promise((resolve) => {
    const worker = new Worker(getWorkerUrl());
    const timer = setTimeout(() => {
      worker.terminate();
      resolve({
        logs: [],
        timedOut: true,
        error: `Timed out after ${TIMEOUT_MS / 1000}s — do you have an infinite loop?`,
        results: tests.map((t) => ({ name: t.name, passed: false })),
      });
    }, TIMEOUT_MS);

    worker.onmessage = (e: MessageEvent<RunResult>) => {
      clearTimeout(timer);
      worker.terminate();
      resolve(e.data);
    };
    worker.onerror = (e) => {
      clearTimeout(timer);
      worker.terminate();
      resolve({ logs: [], error: e.message || "Unknown error", results: tests.map((t) => ({ name: t.name, passed: false })) });
    };
    worker.postMessage({ code, tests });
  });
}
