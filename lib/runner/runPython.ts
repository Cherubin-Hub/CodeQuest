import type { LessonTest, RunResult } from "./harness";
import { PY_RUNNER } from "./pyHarness";
import { pyModulesSetup } from "./pyModules";

/** Keep in sync with the `pyodide` devDependency used by the content checker. */
export const PYODIDE_VERSION = "314.0.8";
const PYODIDE_URL = `https://cdn.jsdelivr.net/pyodide/v${PYODIDE_VERSION}/full/`;

/** First run downloads Python (~10 MB); later runs reuse the warm worker. */
const LOAD_TIMEOUT_MS = 60_000;
const RUN_TIMEOUT_MS = 5_000;

// A module worker (Pyodide 314 refuses classic workers) loads Pyodide once, then
// removes network APIs before any learner code runs. Each run gets fresh globals.
const WORKER_SOURCE = `
var ready = import(${JSON.stringify(PYODIDE_URL + "pyodide.mjs")}).then(function (m) {
  return m.loadPyodide({ indexURL: ${JSON.stringify(PYODIDE_URL)} });
}).then(function (py) {
  py.runPython(${JSON.stringify(PY_RUNNER)});
  py.runPython(${JSON.stringify(pyModulesSetup())});
  var block = ["fetch", "XMLHttpRequest", "WebSocket", "EventSource", "importScripts", "indexedDB", "caches", "BroadcastChannel"];
  for (var i = 0; i < block.length; i++) {
    try { Object.defineProperty(self, block[i], { value: undefined, configurable: false, writable: false }); } catch (e) {}
  }
  // Hide the JS bridge from learner code.
  py.runPython("import sys\\nfor _m in ('js', 'pyodide', 'pyodide_js', 'pyodide.ffi', 'pyodide.http'):\\n    sys.modules[_m] = None");
  self.postMessage({ type: "ready" });
  return py;
});
self.onmessage = function (e) {
  ready.then(function (py) {
    var run = py.globals.get("__cq_run");
    var json;
    try { json = run(e.data.code, JSON.stringify(e.data.tests), e.data.setup || ""); }
    catch (err) { json = JSON.stringify({ logs: [], error: String(err), results: [] }); }
    finally { run.destroy(); }
    self.postMessage({ type: "result", result: JSON.parse(json) });
  }, function (err) {
    self.postMessage({ type: "result", result: { logs: [], error: "Couldn't load Python: " + String(err), results: [] } });
  });
};
`;

let worker: Worker | null = null;
let workerReady = false;

function getWorker() {
  if (!worker) {
    const url = URL.createObjectURL(new Blob([WORKER_SOURCE], { type: "text/javascript" }));
    worker = new Worker(url, { type: "module" });
    workerReady = false;
    worker.addEventListener("message", (e) => {
      if (e.data?.type === "ready") workerReady = true;
    });
  }
  return worker;
}

function resetWorker() {
  worker?.terminate();
  worker = null;
  workerReady = false;
}

/** Start downloading Python in the background (call when a Python lesson opens). */
export function warmUpPython() {
  if (typeof window !== "undefined") getWorker();
}

/** Runs learner Python code (after the lesson's hidden setup, if any) in a sandboxed Pyodide worker with a timeout. */
export function runPython(code: string, tests: LessonTest[], setup = ""): Promise<RunResult> {
  return new Promise((resolve) => {
    const w = getWorker();
    const wasReady = workerReady;
    const limit = wasReady ? RUN_TIMEOUT_MS : LOAD_TIMEOUT_MS;
    const fail = (error: string, timedOut = false) =>
      resolve({ logs: [], error, timedOut, results: tests.map((t) => ({ name: t.name, passed: false })) });

    const timer = setTimeout(() => {
      w.removeEventListener("message", onMessage);
      resetWorker(); // the only way to stop a runaway loop
      fail(
        wasReady
          ? `Timed out after ${RUN_TIMEOUT_MS / 1000}s — do you have an infinite loop?`
          : "Python took too long to load. Check your connection and try again.",
        true,
      );
    }, limit);

    // A worker that fails to start (e.g. offline) never answers; report it instead of hanging.
    function onError() {
      clearTimeout(timer);
      w.removeEventListener("message", onMessage);
      resetWorker();
      fail("Couldn't load Python. Check your connection and try again.");
    }

    function onMessage(e: MessageEvent) {
      if (e.data?.type !== "result") return;
      clearTimeout(timer);
      w.removeEventListener("message", onMessage);
      w.removeEventListener("error", onError);
      const r = e.data.result as RunResult & { error: string | null };
      resolve({ ...r, error: r.error ?? undefined });
    }
    w.addEventListener("message", onMessage);
    w.addEventListener("error", onError, { once: true });
    w.postMessage({ code, tests, setup });
  });
}
