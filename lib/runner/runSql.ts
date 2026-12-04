import type { LessonTest, RunResult } from "./harness";
import { SQL_RUNNER } from "./sqlHarness";

/** Keep in sync with the `sql.js` devDependency used by the content checker. */
export const SQLJS_VERSION = "1.17.0";
const SQLJS_URL = `https://cdn.jsdelivr.net/npm/sql.js@${SQLJS_VERSION}/dist/`;

/** First run downloads SQLite (~1 MB); later runs reuse the warm worker. */
const LOAD_TIMEOUT_MS = 30_000;
const RUN_TIMEOUT_MS = 5_000;

export type TablePreview = { name: string; columns: string[]; values: string[][] };

// The worker loads sql.js once, then removes network APIs. Each run builds a fresh
// in-memory database from the lesson's setup script.
const WORKER_SOURCE = `
importScripts(${JSON.stringify(SQLJS_URL + "sql-wasm.js")});
${SQL_RUNNER}
var ready = initSqlJs({ locateFile: function (f) { return ${JSON.stringify(SQLJS_URL)} + f; } }).then(function (SQL) {
  var block = ["fetch", "XMLHttpRequest", "WebSocket", "EventSource", "importScripts", "indexedDB", "caches", "BroadcastChannel"];
  for (var i = 0; i < block.length; i++) {
    try { Object.defineProperty(self, block[i], { value: undefined, configurable: false, writable: false }); } catch (e) {}
  }
  self.postMessage({ type: "ready" });
  return SQL;
});
self.onmessage = function (e) {
  var d = e.data;
  ready.then(function (SQL) {
    var payload;
    try {
      payload = d.kind === "tables" ? { tables: __cq_sql_tables(SQL, d.setup) } : { result: __cq_sql_run(SQL, d.code, d.setup, d.tests) };
    } catch (err) {
      payload = { error: String(err && err.message || err) };
    }
    payload.type = "reply";
    payload.id = d.id;
    self.postMessage(payload);
  }, function (err) {
    self.postMessage({ type: "reply", id: d.id, error: "Couldn't load SQL: " + String(err) });
  });
};
`;

let worker: Worker | null = null;
let workerReady = false;
let nextId = 1;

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

type Reply = { error?: string; result?: RunResult & { error?: string | null }; tables?: TablePreview[] };

/** Sends one request to the worker; resolves with its reply, or an error on timeout / load failure. */
function request(message: Record<string, unknown>): Promise<Reply & { timedOut?: boolean }> {
  return new Promise((resolve) => {
    const w = getWorker();
    const id = nextId++;
    const wasReady = workerReady;

    const done = (reply: Reply & { timedOut?: boolean }) => {
      clearTimeout(timer);
      w.removeEventListener("message", onMessage);
      w.removeEventListener("error", onError);
      resolve(reply);
    };
    const timer = setTimeout(() => {
      resetWorker(); // the only way to stop a runaway query
      done({
        timedOut: true,
        error: wasReady
          ? `Timed out after ${RUN_TIMEOUT_MS / 1000}s — is your query stuck in a loop?`
          : "SQL took too long to load. Check your connection and try again.",
      });
    }, wasReady ? RUN_TIMEOUT_MS : LOAD_TIMEOUT_MS);

    function onMessage(e: MessageEvent) {
      if (e.data?.type === "reply" && e.data.id === id) done(e.data);
    }
    function onError() {
      resetWorker();
      done({ error: "Couldn't load SQL. Check your connection and try again." });
    }
    w.addEventListener("message", onMessage);
    w.addEventListener("error", onError);
    w.postMessage({ ...message, id });
  });
}

/** Start downloading SQLite in the background (call when an SQL lesson opens). */
export function warmUpSql() {
  if (typeof window !== "undefined") getWorker();
}

/** Runs learner SQL against a fresh copy of the lesson's database, with a timeout. */
export async function runSql(code: string, setup: string, tests: LessonTest[]): Promise<RunResult> {
  const reply = await request({ kind: "run", code, setup, tests });
  if (reply.result) return { ...reply.result, error: reply.result.error ?? undefined };
  return {
    logs: [],
    error: reply.error ?? "Something went wrong running your SQL.",
    timedOut: reply.timedOut,
    results: tests.map((t) => ({ name: t.name, passed: false })),
  };
}

/** The lesson's starting tables, for the Tables tab. */
export async function previewTables(setup: string): Promise<TablePreview[] | { error: string }> {
  const reply = await request({ kind: "tables", setup });
  return reply.tables ?? { error: reply.error ?? "Couldn't load the tables." };
}
