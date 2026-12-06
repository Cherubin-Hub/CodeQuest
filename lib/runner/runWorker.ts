import type { LessonTest, RunResult } from "./harness";

const DEFAULT_TIMEOUT_MS = 4000;
const workerUrls = new Map<string, string>();

/**
 * Shared browser Web Worker runner for CLI & DevOps sandboxes (Terminal, PowerShell, Git, Docker, Kubernetes).
 * Keeps network APIs disabled inside the worker and enforces a strict execution timeout.
 */
export function runWorkerSandbox(
  cacheKey: string,
  runnerSource: string,
  entryFn: string,
  files: { name: string; content: string }[],
  source: string,
  tests: LessonTest[],
  timeoutMs = DEFAULT_TIMEOUT_MS,
): Promise<RunResult> {
  let url = workerUrls.get(cacheKey);
  if (!url) {
    const workerCode = `
${runnerSource}
(function () {
  var block = ["fetch", "XMLHttpRequest", "WebSocket", "EventSource", "importScripts", "indexedDB", "caches", "BroadcastChannel"];
  for (var i = 0; i < block.length; i++) {
    try { Object.defineProperty(self, block[i], { value: undefined, configurable: false, writable: false }); } catch (e) {}
  }
})();
self.onmessage = function (e) {
  Promise.resolve(${entryFn}(e.data.files, e.data.source, e.data.tests)).then(function (r) {
    self.postMessage(r);
  }, function (err) {
    self.postMessage({ logs: [], error: String(err && err.message || err), results: [] });
  });
};
`;
    url = URL.createObjectURL(new Blob([workerCode], { type: "text/javascript" }));
    workerUrls.set(cacheKey, url);
  }
  return new Promise((resolve) => {
    const worker = new Worker(url);
    const fail = (error: string, timedOut = false) =>
      resolve({ logs: [], error, timedOut, results: tests.map((t) => ({ name: t.name, passed: false })) });
    const timer = setTimeout(() => {
      worker.terminate();
      fail(`Timed out after ${timeoutMs / 1000}s — check for an infinite loop`, true);
    }, timeoutMs);
    worker.onmessage = (e: MessageEvent<RunResult>) => {
      clearTimeout(timer);
      worker.terminate();
      resolve(e.data);
    };
    worker.onerror = (e) => {
      clearTimeout(timer);
      worker.terminate();
      fail(e.message || "Unknown error");
    };
    worker.postMessage({ files, source, tests });
  });
}
