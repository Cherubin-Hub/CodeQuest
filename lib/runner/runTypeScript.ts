import type { LessonTest, RunResult } from "./harness";
import { runCode } from "./runCode";
import { TS_ROOT_LIB, TS_RUNNER, finishTsRun, runtimeTests, type TsCheck } from "./tsHarness";

/** Keep in sync with the `typescript` devDependency used by the content checker. */
export const TS_VERSION = "5.9.3";
const TS_URL = `https://cdn.jsdelivr.net/npm/typescript@${TS_VERSION}/lib/`;

/** First run downloads the TypeScript compiler (~2 MB compressed); later checks reuse the warm worker. */
const LOAD_TIMEOUT_MS = 60_000;
const CHECK_TIMEOUT_MS = 10_000;

// A classic worker that loads the compiler and its lib files once, then only type-checks:
// learner code never runs here. The emitted JavaScript runs in a fresh sandboxed worker (runCode).
const WORKER_SOURCE = `
importScripts(${JSON.stringify(TS_URL + "typescript.js")});
${TS_RUNNER}
var libs = {};
function load(name) {
  if (name in libs) return Promise.resolve();
  libs[name] = null;
  return fetch(${JSON.stringify(TS_URL)} + name)
    .then(function (r) { if (!r.ok) throw new Error("HTTP " + r.status + " for " + name); return r.text(); })
    .then(function (text) { libs[name] = text; return Promise.all(__cq_ts_lib_refs(text).map(load)); });
}
var env;
var ready = load(${JSON.stringify(TS_ROOT_LIB)}).then(function () {
  env = __cq_ts_env(ts, libs);
  __cq_ts_check(env, "const warmUp: number = 1;", []);
  self.postMessage({ type: "ready" });
});
self.onmessage = function (e) {
  ready.then(function () {
    var check;
    try { check = __cq_ts_check(env, e.data.code, e.data.tests); }
    catch (err) { check = { diagnostics: ["TypeScript crashed: " + String(err && err.message || err)], markers: [], js: null, typeResults: {} }; }
    self.postMessage({ type: "result", check: check });
  }, function (err) {
    self.postMessage({ type: "result", check: { diagnostics: ["Couldn't load TypeScript: " + String(err && err.message || err)], markers: [], js: null, typeResults: {} } });
  });
};
`;

let worker: Worker | null = null;
let workerReady = false;

function getWorker() {
  if (!worker) {
    const url = URL.createObjectURL(new Blob([WORKER_SOURCE], { type: "text/javascript" }));
    worker = new Worker(url);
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

/** Start downloading the compiler in the background (call when a TypeScript lesson opens). */
export function warmUpTypeScript() {
  if (typeof window !== "undefined") getWorker();
}

type CheckOutcome = { check: TsCheck } | { error: string; timedOut?: boolean };

function typeCheck(code: string, tests: LessonTest[]): Promise<CheckOutcome> {
  return new Promise((resolve) => {
    const w = getWorker();
    const wasReady = workerReady;
    const timer = setTimeout(
      () => {
        w.removeEventListener("message", onMessage);
        resetWorker();
        resolve({
          timedOut: true,
          error: wasReady
            ? `Type-checking took longer than ${CHECK_TIMEOUT_MS / 1000}s. Try simplifying your types.`
            : "TypeScript took too long to load. Check your connection and try again.",
        });
      },
      wasReady ? CHECK_TIMEOUT_MS : LOAD_TIMEOUT_MS,
    );
    function onError() {
      clearTimeout(timer);
      w.removeEventListener("message", onMessage);
      resetWorker();
      resolve({ error: "Couldn't load TypeScript. Check your connection and try again." });
    }
    function onMessage(e: MessageEvent) {
      if (e.data?.type !== "result") return;
      clearTimeout(timer);
      w.removeEventListener("message", onMessage);
      w.removeEventListener("error", onError);
      resolve({ check: e.data.check as TsCheck });
    }
    w.addEventListener("message", onMessage);
    w.addEventListener("error", onError, { once: true });
    w.postMessage({ code, tests });
  });
}

/** Type-checks learner TypeScript, then runs the emitted JavaScript if there are no type errors. */
export async function runTypeScript(code: string, tests: LessonTest[]): Promise<RunResult> {
  const outcome = await typeCheck(code, tests);
  if ("error" in outcome) {
    return { logs: [], error: outcome.error, timedOut: outcome.timedOut, results: tests.map((t) => ({ name: t.name, passed: false })) };
  }
  const { check } = outcome;
  const runtime = check.js === null ? null : await runCode(check.js, runtimeTests(tests));
  return finishTsRun(code, tests, check, runtime);
}
