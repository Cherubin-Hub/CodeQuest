// Multi-file lessons (Node.js and Next.js) keep every file in one string, so drafts, starters,
// solutions and the database stay a single text column. Each file starts with a marker line:
//
//   ==> app/page.jsx <==
//
// Text before the first marker belongs to the lesson's default file (a lesson with no markers is
// just that one file). Splitting and joining are lossless, so the editor can rewrite the string on
// every keystroke without moving the cursor.
// Only erasable TypeScript syntax here so Node can import it directly.

export type VirtualFile = { name: string; content: string };

const MARKER = /^==> (.+?) <==\r?$/;

export function splitFiles(code: string, defaultName: string): VirtualFile[] {
  const lines = code.split("\n");
  if (!lines.some((l) => MARKER.test(l))) return [{ name: defaultName, content: code }];
  const files: VirtualFile[] = [];
  let name: string | null = null;
  let buf: string[] = [];
  const flush = () => {
    const content = buf.join("\n");
    if (name !== null) files.push({ name, content });
    else if (content.trim() !== "") files.push({ name: defaultName, content });
  };
  for (const line of lines) {
    const m = MARKER.exec(line);
    if (m) {
      flush();
      name = cleanName(m[1]);
      buf = [];
    } else {
      buf.push(line);
    }
  }
  flush();
  return files;
}

export function joinFiles(files: VirtualFile[], defaultName: string): string {
  if (files.length === 1 && files[0].name === defaultName) return files[0].content;
  return files.map((f) => `==> ${f.name} <==\n${f.content}`).join("\n");
}

export function cleanName(name: string) {
  return name.trim().replace(/\\/g, "/").replace(/^\.?\//, "");
}

/** The default (entry) file for each multi-file language. */
export const DEFAULT_FILE: Record<string, string> = { node: "index.js", nextjs: "app/page.jsx", angular: "app/app.component.ts", vue: "App.vue", php: "index.php", django: "views.py", aspnet: "Program.cs", terminal: "script.sh", powershell: "script.ps1", git: "commands.sh", docker: "Dockerfile", kubernetes: "deployment.yaml", dart: "main.dart", flutter: "lib/main.dart", swift: "main.swift", swiftui: "ContentView.swift", kotlin: "main.kt", java: "Main.java", csharp: "Program.cs", go: "main.go", ruby: "main.rb", lua: "main.lua" };

export const isMultiFile = (language: string) => language in DEFAULT_FILE;
