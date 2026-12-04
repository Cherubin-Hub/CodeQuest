// Loads course content from /content (course.json + lessons/*.md + cheatsheets/*.md).
import { readFileSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import type { LessonTest } from "../lib/runner/harness.ts";

const root = join(dirname(fileURLToPath(import.meta.url)), "..", "content");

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
  tests: LessonTest[];
};

export type Chapter = { slug: string; title: string; position: number; cheatSheet: string; lessons: Lesson[] };
export type Course = { step: number; slug: string; title: string; description: string; chapters: Chapter[] };
export type Mission = { code: string; title: string; target: number; xp_reward: number; gem_reward: number };
export type Content = {
  path: { slug: string; title: string; description: string };
  courses: Course[];
  missions: Mission[];
};

const TEST_TYPES = new Set(["output", "includes", "expr", "code", "nocode"]);

function parseLesson(slug: string, position: number): Lesson {
  const file = join(root, "lessons", `${slug}.md`);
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
    tests,
  };
}

export function loadContent(): Content {
  const course = JSON.parse(readFileSync(join(root, "course.json"), "utf8"));
  return {
    path: course.path,
    missions: course.missions,
    courses: course.courses.map((c: { step: number; slug: string; title: string; description: string; chapters: { slug: string; title: string; lessons: string[] }[] }) => ({
      ...c,
      chapters: c.chapters.map((ch, ci) => {
        const sheet = join(root, "cheatsheets", `${ch.slug}.md`);
        return {
          slug: ch.slug,
          title: ch.title,
          position: ci + 1,
          cheatSheet: existsSync(sheet) ? readFileSync(sheet, "utf8").replace(/\r\n/g, "\n").trim() : "",
          lessons: ch.lessons.map((slug, li) => parseLesson(slug, li + 1)),
        };
      }),
    })),
  };
}
