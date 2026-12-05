// Loads course content. Each journey (learning path) lives in its own folder:
//   content/            → Software Engineer (JavaScript)  — also holds the missions
//   content/python/     → Python
//   content/sql/        → SQL (SQLite)
//   content/react/      → React
//   content/typescript/ → TypeScript
//   content/react-native/ → React Native (react-native-web)
// with course.json + lessons/*.md + cheatsheets/*.md inside.
import { readFileSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import type { LessonTest } from "../lib/runner/harness.ts";

const contentRoot = join(dirname(fileURLToPath(import.meta.url)), "..", "content");

/** Journey folders, relative to /content. Add a folder here to ship a new journey. */
export const JOURNEY_DIRS = ["", "python", "sql", "react", "typescript", "react-native", "html-css", "nodejs", "nextjs"];

export type Language = "javascript" | "python" | "sql" | "react" | "typescript" | "react-native" | "html" | "node" | "nextjs";

export type Lesson = {
  slug: string;
  position: number;
  kind: "theory_practice" | "mastery";
  title: string;
  xp: number;
  gems: number;
  theory: string;
  task: string;
  hint: string;
  starter: string;
  solution: string;
  /** SQL lessons: script that builds the starting database before each run. */
  setup: string;
  tests: LessonTest[];
};

export type Chapter = { slug: string; title: string; position: number; cheatSheet: string; lessons: Lesson[] };
export type Course = { step: number; slug: string; title: string; description: string; language: Language; chapters: Chapter[] };
export type Mission = { code: string; title: string; target: number; xp_reward: number; gem_reward: number };
export type Content = {
  path: { slug: string; title: string; description: string };
  courses: Course[];
  missions: Mission[];
};

const TEST_TYPES = new Set(["output", "includes", "expr", "code", "nocode", "result", "rows", "columns", "typeok", "typeerror", "exitcode"]);

export function parseLesson(slug: string, position: number, dir = ""): Lesson {
  const file = join(contentRoot, dir, "lessons", `${slug}.md`);
  const raw = readFileSync(file, "utf8").replace(/\r\n/g, "\n");
  const fm = /^---\n([\s\S]*?)\n---\n/.exec(raw);
  if (!fm) throw new Error(`${slug}: missing front matter`);
  const meta: Record<string, string> = {};
  for (const line of fm[1].split("\n")) {
    const i = line.indexOf(":");
    if (i > 0) meta[line.slice(0, i).trim()] = line.slice(i + 1).trim();
  }

  const sections: Record<string, string> = {};
  const parts = raw.slice(fm[0].length).split(/^=== (\w+)\s*$/m);
  for (let i = 1; i < parts.length; i += 2) sections[parts[i]] = parts[i + 1].replace(/^\n+|\s+$/g, "");

  const tests: LessonTest[] = (sections.tests ?? "")
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean)
    .map((line) => {
      const a = line.indexOf(" | ");
      const b = line.indexOf(" | ", a + 3);
      if (a < 0 || b < 0) throw new Error(`${slug}: bad test line "${line}"`);
      const type = line.slice(0, a).trim();
      if (!TEST_TYPES.has(type)) throw new Error(`${slug}: unknown test type "${type}"`);
      return { type, name: line.slice(a + 3, b).trim(), value: line.slice(b + 3) } as LessonTest;
    });

  const kind = (meta.kind ?? "theory_practice") as Lesson["kind"];
  if (!meta.title) throw new Error(`${slug}: missing title`);
  if (!tests.length) throw new Error(`${slug}: no tests`);
  for (const s of ["theory", "task", "starter", "solution"]) {
    if (sections[s] === undefined) throw new Error(`${slug}: missing === ${s}`);
  }

  return {
    slug,
    position,
    kind,
    title: meta.title,
    xp: Number(meta.xp ?? (kind === "mastery" ? 25 : 10)),
    gems: Number(meta.gems ?? (kind === "mastery" ? 5 : 2)),
    theory: sections.theory,
    task: sections.task,
    hint: sections.hint ?? "",
    starter: sections.starter,
    solution: sections.solution,
    setup: sections.setup ?? "",
    tests,
  };
}

type RawCourse = { step: number; slug: string; title: string; description: string; language?: Language; chapters: { slug: string; title: string; lessons: string[] }[] };

export function loadContent(dir = ""): Content {
  const root = join(contentRoot, dir);
  const course = JSON.parse(readFileSync(join(root, "course.json"), "utf8"));
  return {
    path: course.path,
    missions: course.missions ?? [],
    courses: course.courses.map((c: RawCourse) => ({
      ...c,
      language: c.language ?? course.language ?? "javascript",
      chapters: c.chapters.map((ch, ci) => {
        const sheet = join(root, "cheatsheets", `${ch.slug}.md`);
        return {
          slug: ch.slug,
          title: ch.title,
          position: ci + 1,
          cheatSheet: existsSync(sheet) ? readFileSync(sheet, "utf8").replace(/\r\n/g, "\n").trim() : "",
          lessons: ch.lessons.map((slug, li) => parseLesson(slug, li + 1, dir)),
        };
      }),
    })),
  };
}

/** Every journey's content, in JOURNEY_DIRS order. */
export function loadAllContent(): (Content & { dir: string })[] {
  return JOURNEY_DIRS.map((dir) => ({ ...loadContent(dir), dir }));
}
