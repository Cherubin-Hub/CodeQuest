import type { LessonTest, RunResult } from "./harness";
import type { TablePreview } from "./runSql";
import { PG_RUNNER } from "./pgHarness";

/** Keep in sync with the `@electric-sql/pglite` devDependency used by the content checker. */
export const PGLITE_VERSION = "0.6.2";
const PGLITE_URL = `https://cdn.jsdelivr.net/npm/@electric-sql/pglite@${PGLITE_VERSION}/dist/index.js`;

/** First run downloads PostgreSQL (a few MB) and initialises a database; later runs reuse the warm worker. */
const LOAD_TIMEOUT_MS = 60_000;
const RUN_TIMEOUT_MS = 8_000;

// A module worker loads PGlite once and creates an in-memory database, then removes
// network APIs before any learner SQL runs. Each run resets the database and rebuilds
// it from the lesson's setup script (see lib/runner/pgHarness.ts).
const WORKER_SOURCE = `
${PG_RUNNER}
var ready = import(${JSON.stringify(PGLITE_URL)}).then(function (m) {
  return m.PGlite.create();
}).then(function (db) {
  var block = ["fetch", "XMLHttpRequest", "WebSocket", "EventSource", "importScripts", "indexedDB", "caches", "BroadcastChannel"];
  for (var i = 0; i < block.length; i++) {
    try { Object.defineProperty(self, block[i], { value: undefined, configurable: false, writable: false }); } catch (e) {}
  }
  self.postMessage({ type: "ready" });
  return db;
});
self.onmessage = function (e) {
  var d = e.data;
  ready.then(function (db) {
    var work = d.kind === "tables"
      ? __cq_pg_tables(db, d.setup).then(function (t) { return { tables: t }; })
      : __cq_pg_run(db, d.code, d.setup, d.tests).then(function (r) { return { result: r }; });
    return work.then(null, function (err) { return { error: String(err && err.message || err) }; });
  }, function (err) {
    return { error: "Couldn't load PostgreSQL: " + String(err && err.message || err) };
  }).then(function (payload) {
    payload.type = "reply";
    payload.id = d.id;
    self.postMessage(payload);
  });
};
`;

let worker: Worker | null = null;
let workerReady = false;
let nextId = 1;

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
          ? `Timed out after ${RUN_TIMEOUT_MS / 1000}s. Is your query generating far too many rows?`
          : "PostgreSQL took too long to load. Check your connection and try again.",
      });
    }, wasReady ? RUN_TIMEOUT_MS : LOAD_TIMEOUT_MS);

    function onMessage(e: MessageEvent) {
      if (e.data?.type === "reply" && e.data.id === id) done(e.data);
    }
    function onError() {
      resetWorker();
      done({ error: "Couldn't load PostgreSQL. Check your connection and try again." });
    }
    w.addEventListener("message", onMessage);
    w.addEventListener("error", onError);
    w.postMessage({ ...message, id });
  });
}

/** Start downloading PostgreSQL (PGlite) in the background. */
export function warmUpPostgres() {
  if (typeof window !== "undefined") getWorker();
}

/** Runs learner SQL against a fresh PostgreSQL database built from the lesson's setup. */
export async function runPostgres(code: string, setup: string, tests: LessonTest[]): Promise<RunResult> {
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
export async function previewPostgresTables(setup: string): Promise<TablePreview[] | { error: string }> {
  const reply = await request({ kind: "tables", setup });
  return reply.tables ?? { error: reply.error ?? "Couldn't load the tables." };
}
