import type { LessonTest, RunResult } from "./harness";
import { NODE_RUNNER } from "./nodeHarness";

const TIMEOUT_MS = 5000;

// A throwaway worker per run: network and script loading are removed before learner code runs.
// Timers are simulated inside the runner, so MessageChannel only drives its event loop.
const WORKER_SOURCE = `
${NODE_RUNNER}
(function () {
  var block = ["XMLHttpRequest", "WebSocket", "EventSource", "importScripts", "indexedDB", "caches", "BroadcastChannel"];
  for (var i = 0; i < block.length; i++) {
    try { Object.defineProperty(self, block[i], { value: undefined, configurable: false, writable: false }); } catch (e) {}
  }
  try { self.fetch = function () { return Promise.reject(new TypeError("fetch failed")); }; } catch (e) {}
})();
var __cq_channel = new MessageChannel();
var __cq_tasks = [];
__cq_channel.port1.onmessage = function () { var t = __cq_tasks.shift(); if (t) t(); };
var __cq_env = {
  macrotask: function (fn) { __cq_tasks.push(fn); __cq_channel.port2.postMessage(0); },
  onRejection: function (handler) {
    function h(e) { e.preventDefault(); handler(e.reason); }
    self.addEventListener("unhandledrejection", h);
    return function () { self.removeEventListener("unhandledrejection", h); };
  },
};
self.onmessage = function (e) {
  __cq_node_run(__cq_env, e.data.files, e.data.source, e.data.tests).then(function (r) { self.postMessage(r); }, function (err) {
    self.postMessage({ logs: [], error: String(err && err.message || err), results: [] });
  });
};
`;

let workerUrl: string | null = null;

/** Runs a Node.js lesson (all its files) in a fresh, sandboxed Web Worker with a hard timeout. */
export async function runNode(code: string, setup: string, tests: LessonTest[]): Promise<RunResult> {
  const { compileModules } = await import("./compileModules");
  const files = compileModules(code, setup, "node");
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
