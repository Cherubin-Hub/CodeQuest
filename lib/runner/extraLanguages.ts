import type { LessonTest, RunResult } from "./harness";
import type { TablePreview } from "./runSql";

/**
 * Single-file lesson languages that plug into the lesson player through one table instead of
 * their own branches: PostgreSQL, R, Excel, Power BI (DAX) and AI prompts. Each runner is loaded
 * on demand (its engine is a separate chunk), so lessons in other languages never download it.
 */
export type ExtraLanguage = "postgresql" | "r" | "excel" | "powerbi" | "prompt";

export type ExtraLanguageInfo = {
  /** Name shown above the editor, e.g. "query.sql". */
  file: string;
  /** Hint shown in the empty console. */
  note: string;
  run: (code: string, setup: string, tests: LessonTest[]) => Promise<RunResult>;
  /** Start downloading anything heavy as soon as a lesson opens. */
  warmUp?: () => void;
  /** Lessons with setup data get a Tables tab showing it. */
  previewTables?: (setup: string) => Promise<TablePreview[] | { error: string }>;
};

export const EXTRA_LANGUAGES: Record<ExtraLanguage, ExtraLanguageInfo> = {
  postgresql: {
    file: "query.sql",
    note: " Your SQL runs on a real PostgreSQL database in your browser (first run downloads it). The Tables tab shows the starting data.",
    run: (code, setup, tests) => import("./runPostgres").then((m) => m.runPostgres(code, setup, tests)),
    warmUp: () => void import("./runPostgres").then((m) => m.warmUpPostgres()),
    previewTables: (setup) => import("./runPostgres").then((m) => m.previewPostgresTables(setup)),
  },
  r: {
    file: "script.R",
    note: " Your R script runs in a sandboxed R runtime.",
    run: (code, setup, tests) => import("./runR").then((m) => m.runR(code, setup, tests)),
  },
  excel: {
    file: "workbook.xlsx",
    note: " Your formulas are calculated on the lesson's sheet; the console shows the finished grid.",
    run: (code, setup, tests) => import("./runExcel").then((m) => m.runExcel(code, setup, tests)),
  },
  powerbi: {
    file: "model.dax",
    note: " Your DAX runs against the lesson's data model; the console shows each visual's table.",
    run: (code, setup, tests) => import("./runPowerbi").then((m) => m.runPowerbi(code, setup, tests)),
  },
  prompt: {
    file: "prompt.md",
    note: " Your prompt is checked for the techniques the lesson asks for; the console shows how it is read.",
    run: (code, setup, tests) => import("./runPrompt").then((m) => m.runPrompt(code, setup, tests)),
  },
};

export function extraLanguage(language: string): ExtraLanguageInfo | undefined {
  return (EXTRA_LANGUAGES as Record<string, ExtraLanguageInfo>)[language];
}
