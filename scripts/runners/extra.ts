// Content-checker runners for the single-file extra languages (lib/runner/extraLanguages.ts).
import type { LessonTest, RunResult } from "../../lib/runner/harness.ts";
import { extraLessonFiles } from "../../lib/runner/extraFiles.ts";
import { R_RUNNER } from "../../lib/runner/rHarness.ts";
import { EXCEL_RUNNER } from "../../lib/runner/excelHarness.ts";
import { POWERBI_RUNNER } from "../../lib/runner/powerbiHarness.ts";
import { PROMPT_RUNNER } from "../../lib/runner/promptHarness.ts";

export type Runner = (code: string, tests: LessonTest[], setup: string) => RunResult | Promise<RunResult>;

function sandbox(language: string, source: string, fnName: string): Runner {
  const run = new Function(`${source}; return ${fnName};`)() as (
    files: unknown[], source: string, tests: LessonTest[],
  ) => Promise<RunResult>;
  return (code, tests, setup) => run(extraLessonFiles(language, code, setup), code, tests);
}

const cache = new Map<string, Runner>();

/** The runner for an extra language, or null for any other language. */
export async function getExtraRunner(language: string): Promise<Runner | null> {
  const hit = cache.get(language);
  if (hit) return hit;
  let runner: Runner | null = null;
  if (language === "r") runner = sandbox("r", R_RUNNER, "__cq_r_run");
  else if (language === "excel") runner = sandbox("excel", EXCEL_RUNNER, "__cq_excel_run");
  else if (language === "powerbi") runner = sandbox("powerbi", POWERBI_RUNNER, "__cq_powerbi_run");
  else if (language === "prompt") runner = sandbox("prompt", PROMPT_RUNNER, "__cq_prompt_run");
  else if (language === "postgresql") runner = await (await import("./postgres.ts")).makePostgresRunner();
  if (runner) cache.set(language, runner);
  return runner;
}
