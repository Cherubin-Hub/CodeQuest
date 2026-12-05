// Prepares a multi-file lesson (Node.js or Next.js) for its runner: every JavaScript file is turned
// into CommonJS-style code with sucrase (imports -> require, plus JSX for Next.js) so the runner can
// load it as a module. Shared by the browser and the content checker.
// Only erasable TypeScript syntax here so Node can import it directly.
import { transform } from "sucrase";
import { splitFiles, DEFAULT_FILE, type VirtualFile } from "./files.ts";

export type ModuleFile = VirtualFile & { compiled?: string; error?: string; learner: boolean };

const SCRIPT = /\.(c|m)?(j|t)sx?$/;

export function compileModules(code: string, setup: string, language: "node" | "nextjs"): ModuleFile[] {
  const def = DEFAULT_FILE[language];
  const learner = splitFiles(code, def).map((f) => ({ ...f, learner: true }));
  const fixtures = setup.trim() ? splitFiles(setup, "data.txt").map((f) => ({ ...f, learner: false })) : [];
  return [...learner, ...fixtures].map((f): ModuleFile => {
    if (!SCRIPT.test(f.name)) return f;
    try {
      const src = f.content.replace(/\bimport\.meta\b/g, "__cq_import_meta");
      const { code: compiled } = transform(src, {
        // .ts / .tsx files have their types stripped (as Node 24 and Next.js both allow).
        transforms: [...(/\.tsx?$/.test(f.name) ? (["typescript"] as const) : []), ...(language === "nextjs" || /x$/.test(f.name) ? (["jsx"] as const) : []), "imports" as const],
        production: true,
        filePath: f.name,
      });
      return { ...f, compiled };
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e);
      return { ...f, error: `SyntaxError in ${f.name}: ${msg.replace(/^Error transforming [^:]+: /, "").replace(/\((\d+):(\d+)\)\s*$/, "(line $1, column $2)")}` };
    }
  });
}
