// Only erasable TypeScript syntax here so Node can import it directly.
import type { VirtualFile } from "./files.ts";

/** The learner's file name for each single-file extra language (see extraLanguages.ts). */
export const EXTRA_FILE: Record<string, string> = {
  postgresql: "query.sql",
  r: "script.R",
  excel: "workbook.xlsx",
  powerbi: "model.dax",
  prompt: "prompt.md",
};

/** The files a runner receives: the learner's code, then the lesson's setup (if any) as "setup". */
export function extraLessonFiles(language: string, code: string, setup: string): VirtualFile[] {
  const files: VirtualFile[] = [{ name: EXTRA_FILE[language] ?? "main", content: code }];
  if (setup.trim()) files.push({ name: "setup", content: setup });
  return files;
}
