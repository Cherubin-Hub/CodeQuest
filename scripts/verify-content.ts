// Checks every lesson: the solution must pass all tests and the starter code must not.
// Run: npm run content:verify                       (every lesson in every journey)
//      npm run content:verify -- a b c              (only these JavaScript lesson slugs)
//      npm run content:verify -- --path python a b  (only these lessons from content/python)
//      npm run content:verify -- --path sql a b     (only these lessons from content/sql)
import { createRequire } from "node:module";
import { readFileSync } from "node:fs";
import { RUNNER_SOURCE, type RunResult, type LessonTest } from "../lib/runner/harness.ts";
import { PY_RUNNER } from "../lib/runner/pyHarness.ts";
import { SQL_RUNNER } from "../lib/runner/sqlHarness.ts";
import { loadAllContent, parseLesson, type Language, type Lesson } from "./content.ts";

type Runner = (code: string, tests: LessonTest[], setup: string) => RunResult;

const runJs = new Function(`${RUNNER_SOURCE}; return __runLesson;`)() as Runner;

let sqlRunner: Runner | null = null;
async function getSqlRunner(): Promise<Runner> {
  if (sqlRunner) return sqlRunner;
  const require = createRequire(import.meta.url);
  const initSqlJs = require("sql.js") as (opts?: object) => Promise<unknown>;
  const SQL = await initSqlJs();
  const run = new Function(`${SQL_RUNNER}; return __cq_sql_run;`)() as (sql: unknown, code: string, setup: string, tests: LessonTest[]) => RunResult;
  sqlRunner = (code, tests, setup) => run(SQL, code, setup, tests);
  return sqlRunner;
}

let pyRunner: Runner | null = null;
async function getPyRunner(): Promise<Runner> {
  if (pyRunner) return pyRunner;
  const require = createRequire(import.meta.url);
  const { loadPyodide } = require("pyodide") as typeof import("pyodide");
  const py = await loadPyodide();
  py.runPython(PY_RUNNER);
  const run = py.globals.get("__cq_run") as (code: string, tests: string) => string;
  pyRunner = (code, tests) => {
    const r = JSON.parse(run(code, JSON.stringify(tests)));
    return { ...r, error: r.error ?? undefined };
  };
  return pyRunner;
}

// ---- pick lessons ----
const args = process.argv.slice(2);
let dir = "";
if (args[0] === "--path") {
  dir = args[1] ?? "";
  args.splice(0, 2);
}

type Item = { lesson: Lesson; language: Language };
let items: Item[];
if (args.length) {
  // Read the journey's language straight from its course.json (lesson files may still be in progress).
  const courseJson = JSON.parse(readFileSync(new URL(`../content/${dir ? dir + "/" : ""}course.json`, import.meta.url), "utf8"));
  const language: Language = courseJson.language ?? "javascript";
  items = args.map((slug) => ({ lesson: parseLesson(slug, 0, dir), language }));
} else {
  items = loadAllContent().flatMap((c) =>
    c.courses.flatMap((course) =>
      course.chapters.flatMap((ch) => ch.lessons.map((lesson) => ({ lesson, language: course.language }))),
    ),
  );
}

// ---- run ----
let failures = 0;
for (const { lesson: l, language } of items) {
  const run = language === "python" ? await getPyRunner() : language === "sql" ? await getSqlRunner() : runJs;
  const sol = run(l.solution, l.tests, l.setup);
  const failed = sol.results.filter((r) => !r.passed);
  if (sol.error || failed.length) {
    failures++;
    console.error(`✗ ${l.slug}: solution fails`, sol.error ?? "", failed.map((f) => f.name), "\n  output:", sol.logs);
  }
  const start = run(l.starter, l.tests, l.setup);
  if (start.results.every((r) => r.passed)) {
    failures++;
    console.error(`✗ ${l.slug}: starter code already passes every test`);
  }
}

if (failures) {
  console.error(`\n${failures} problem(s) found`);
  process.exit(1);
}
console.log(`✓ ${items.length} lesson(s) verified`);
