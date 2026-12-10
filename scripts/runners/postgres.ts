// Content-checker runner for PostgreSQL lessons (PGlite from npm), using the same
// grading source as the browser worker (lib/runner/pgHarness.ts).
import type { LessonTest, RunResult } from "../../lib/runner/harness.ts";
import { PG_RUNNER } from "../../lib/runner/pgHarness.ts";
import type { Runner } from "./extra.ts";

type PgRun = (db: unknown, code: string, setup: string, tests: LessonTest[]) => Promise<RunResult & { error?: string | null }>;

export async function makePostgresRunner(): Promise<Runner> {
  const { PGlite } = await import("@electric-sql/pglite");
  const db = await PGlite.create();
  const run = new Function(`${PG_RUNNER}; return __cq_pg_run;`)() as PgRun;
  return async (code, tests, setup) => {
    const r = await run(db, code, setup, tests);
    return { ...r, error: r.error ?? undefined };
  };
}
