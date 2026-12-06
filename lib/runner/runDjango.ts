import type { LessonTest, RunResult } from "./harness";
import { splitFiles, DEFAULT_FILE } from "./files";
import { DJANGO_RUNNER } from "./djangoHarness";
import { PYODIDE_VERSION } from "./runPython";

const PYODIDE_URL = `https://cdn.jsdelivr.net/pyodide/v${PYODIDE_VERSION}/full/`;
const LOAD_TIMEOUT_MS = 60_000;
const RUN_TIMEOUT_MS = 5_000;

const WORKER_SOURCE = `
var ready = import(${JSON.stringify(PYODIDE_URL + "pyodide.mjs")}).then(function (m) {
  return m.loadPyodide({ indexURL: ${JSON.stringify(PYODIDE_URL)} });
}).then(function (py) {
  py.runPython(${JSON.stringify(DJANGO_RUNNER)});
  var block = ["fetch", "XMLHttpRequest", "WebSocket", "EventSource", "importScripts", "indexedDB", "caches", "BroadcastChannel"];
  for (var i = 0; i < block.length; i++) {
    try { Object.defineProperty(self, block[i], { value: undefined, configurable: false, writable: false }); } catch (e) {}
  }
  py.runPython("import sys\\nfor _m in ('js', 'pyodide', 'pyodide_js', 'pyodide.ffi', 'pyodide.http'):\\n    sys.modules[_m] = None");
  self.postMessage({ type: "ready" });
  return py;
});
self.onmessage = function (e) {
  ready.then(function (py) {
    var run = py.globals.get("__cq_dj_run");
    var json;
    try { json = run(JSON.stringify(e.data.files), e.data.source, JSON.stringify(e.data.tests)); }
    catch (err) { json = JSON.stringify({ logs: [], error: String(err), results: [] }); }
    finally { run.destroy(); }
    self.postMessage({ type: "result", result: JSON.parse(json) });
  }, function (err) {
    self.postMessage({ type: "result", result: { logs: [], error: "Couldn't load Django runtime: " + String(err), results: [] } });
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

/** Start downloading Pyodide in the background when a Django lesson opens. */
export function warmUpDjango() {
  if (typeof window !== "undefined") getWorker();
}

/** Runs a Django lesson inside the sandboxed Pyodide Web Worker. */
export function runDjango(code: string, setup: string, tests: LessonTest[]): Promise<RunResult> {
  const learner = splitFiles(code, DEFAULT_FILE.django);
  const fixtures = setup.trim() ? splitFiles(setup, "data.txt") : [];
  const files = [...learner, ...fixtures];
  return new Promise((resolve) => {
    const w = getWorker();
    const wasReady = workerReady;
    const limit = wasReady ? RUN_TIMEOUT_MS : LOAD_TIMEOUT_MS;
    const fail = (error: string, timedOut = false) =>
      resolve({ logs: [], error, timedOut, results: tests.map((t) => ({ name: t.name, passed: false })) });
    const timer = setTimeout(() => {
      w.removeEventListener("message", onMessage);
      resetWorker();
      fail(
        wasReady
          ? `Timed out after ${RUN_TIMEOUT_MS / 1000}s — do you have an infinite loop?`
          : "Django runtime took too long to load. Check your connection and try again.",
        true,
      );
    }, limit);
    function onError() {
      clearTimeout(timer);
      w.removeEventListener("message", onMessage);
      resetWorker();
      fail("Couldn't load Django runtime. Check your connection and try again.");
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
    w.postMessage({ files, source: code, tests });
  });
}
