import type { LessonTest, RunResult } from "./harness";
import { splitFiles, DEFAULT_FILE } from "./files";
import { ASPNET_RUNNER } from "./aspnetHarness";

const TIMEOUT_MS = 4000;

const WORKER_SOURCE = `
${ASPNET_RUNNER}
(function () {
  var block = ["fetch", "XMLHttpRequest", "WebSocket", "EventSource", "importScripts", "indexedDB", "caches", "BroadcastChannel"];
  for (var i = 0; i < block.length; i++) {
    try { Object.defineProperty(self, block[i], { value: undefined, configurable: false, writable: false }); } catch (e) {}
  }
})();
self.onmessage = function (e) {
  __cq_aspnet_run(e.data.files, e.data.source, e.data.tests).then(function (r) {
    self.postMessage(r);
  }, function (err) {
    self.postMessage({ logs: [], error: String(err && err.message || err), results: [] });
  });
};
`;

let workerUrl: string | null = null;

/** Runs an ASP.NET Core (C#) lesson inside a sandboxed Web Worker. */
export function runAspnet(code: string, setup: string, tests: LessonTest[]): Promise<RunResult> {
  const learner = splitFiles(code, DEFAULT_FILE.aspnet);
  const fixtures = setup.trim() ? splitFiles(setup, "data.txt") : [];
  const files = [...learner, ...fixtures];
  workerUrl ??= URL.createObjectURL(new Blob([WORKER_SOURCE], { type: "text/javascript" }));
  return new Promise((resolve) => {
    const worker = new Worker(workerUrl!);
    const fail = (error: string, timedOut = false) =>
      resolve({ logs: [], error, timedOut, results: tests.map((t) => ({ name: t.name, passed: false })) });
    const timer = setTimeout(() => {
      worker.terminate();
      fail(`Timed out after ${TIMEOUT_MS / 1000}s — do you have an infinite loop?`, true);
    }, TIMEOUT_MS);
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
    worker.postMessage({ files, source: code, tests });
  });
}
