// Loads course content. Each journey (learning path) lives in its own folder:
//   content/            → Software Engineer (JavaScript)  — also holds the missions
//   content/python/     → Python
//   content/sql/        → SQL (SQLite)
//   content/react/      → React
//   content/typescript/ → TypeScript
//   content/react-native/ → React Native (react-native-web)
//   content/angular/      → Angular (standalone components, signals & router)
//   content/vue/          → Vue (Composition API, <script setup> & router)
//   content/tailwind/     → Tailwind CSS (utility-first styling & responsive design)
//   content/php/          → PHP (PHP 8, OOP, templates & HTTP routing)
//   content/django/       → Django (Python URLs, views, models, templates & forms)
//   content/aspnet/       → ASP.NET Core (C# Minimal APIs, DI, middleware & controllers)
//   content/terminal/     → Terminal (POSIX shell, pipes, text processing & scripting)
//   content/powershell/   → PowerShell (cmdlets, object pipeline, JSON/CSV & functions)
//   content/git/          → Git (staging, commits, branches, merges, rebasing & remotes)
//   content/docker/       → Docker (Dockerfiles, images, containers, volumes, networks & Compose)
//   content/kubernetes/   → Kubernetes (Pods, Deployments, Services, ConfigMaps & kubectl)
//   content/dart/         → Dart (null safety, OOP, mixins, futures, streams & pattern matching)
//   content/flutter/      → Flutter (widgets, Material/Layout, StatefulWidget, forms & navigation)
//   content/swift/        → Swift (optionals, structs, enums, protocols, closures & async/await)
//   content/swiftui/      → SwiftUI (Views, stacks, @State, @Binding, Lists & NavigationStack)
//   content/kotlin/       → Kotlin (null safety, when, collections, lambdas, data classes, sealed classes & generics)
//   content/java/         → Java (OOP, collections, interfaces, records, Optionals, streams & exceptions)
//   content/csharp/       → C# (LINQ, records, properties, pattern matching, interfaces, generics & exceptions)
//   content/go/           → Go (slices, maps, structs, receivers, interfaces, multiple returns & errors)
//   content/ruby/         → Ruby (blocks, symbols, arrays/hashes, classes, modules/mixins & exceptions)
//   content/lua/          → Lua (tables, metatables, closures, multiple returns, modules & pcall)
// with course.json + lessons/*.md + cheatsheets/*.md inside.
import { readFileSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import type { LessonTest } from "../lib/runner/harness.ts";
import { LEVEL_KEYS, type LevelKey } from "../lib/levels.ts";

const contentRoot = join(dirname(fileURLToPath(import.meta.url)), "..", "content");

/** Journey folders, relative to /content. Add a folder here to ship a new journey. */
export const JOURNEY_DIRS = ["", "python", "sql", "react", "typescript", "react-native", "html-css", "nodejs", "nextjs", "angular", "vue", "tailwind", "php", "django", "aspnet", "terminal", "powershell", "git", "docker", "kubernetes", "dart", "flutter", "swift", "swiftui", "kotlin", "java", "csharp", "go", "ruby", "lua", "postgresql", "r", "excel", "power-bi", "machine-learning", "ai-prompts", "ai-engineering", "pyspark"];

export type Language = "javascript" | "python" | "sql" | "react" | "typescript" | "react-native" | "html" | "tailwind" | "node" | "nextjs" | "angular" | "vue" | "php" | "django" | "aspnet" | "terminal" | "powershell" | "git" | "docker" | "kubernetes" | "dart" | "flutter" | "swift" | "swiftui" | "kotlin" | "java" | "csharp" | "go" | "ruby" | "lua" | "postgresql" | "r" | "excel" | "powerbi" | "prompt";

export type Lesson = {
  slug: string;
  position: number;
  /** "project" = a level's final project (the last lesson of every level). */
  kind: "theory_practice" | "mastery" | "project";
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
  /** Up to 5 multiple-choice questions shown before the code editor (theory + practice lessons). */
  quiz: QuizQuestion[];
};

export type QuizQuestion = { question: string; choices: string[]; answer: number; explain: string };

/**
 * Parses a lesson's `=== quiz` section:
 *
 *   ? What does typeof "5" return?   (markdown; may continue on the next lines, code fences allowed)
 *   - "number"                       (wrong choice)
 *   + "string"                       (the one right choice)
 *   > Quotes make a string.          (optional explanation shown after answering)
 */
export function parseQuiz(slug: string, text: string): QuizQuestion[] {
  const out: (QuizQuestion & { right: number })[] = [];
  let cur: (QuizQuestion & { right: number }) | null = null;
  let fence = false;
  for (const line of text.split("\n")) {
    if (!fence && line.startsWith("? ")) {
      cur = { question: line.slice(2), choices: [], answer: -1, explain: "", right: 0 };
      out.push(cur);
      continue;
    }
    if (!cur) {
      if (line.trim()) throw new Error(`${slug}: quiz text before the first "? " question`);
      continue;
    }
    if (/^\s*```/.test(line)) fence = !fence;
    if (!fence && /^[-+] /.test(line)) {
      if (line[0] === "+") (cur.answer = cur.choices.length), cur.right++;
      cur.choices.push(line.slice(2).trim());
    } else if (!fence && line.startsWith("> ")) {
      cur.explain += (cur.explain ? "\n" : "") + line.slice(2);
    } else if (!cur.choices.length) {
      cur.question += "\n" + line;
    } else if (line.trim()) {
      throw new Error(`${slug}: unexpected quiz line after the choices: "${line}"`);
    }
  }
  if (out.length > 5) throw new Error(`${slug}: a quiz has at most 5 questions`);
  return out.map(({ right, ...q }, i) => {
    if (q.choices.length < 2 || q.choices.length > 5) throw new Error(`${slug}: quiz question ${i + 1} needs 2 to 5 choices`);
    if (right !== 1) throw new Error(`${slug}: quiz question ${i + 1} needs exactly one "+ " right choice`);
    return { ...q, question: q.question.trim() };
  });
}

export type Chapter = { slug: string; title: string; position: number; cheatSheet: string; lessons: Lesson[] };
export type Course = { step: number; slug: string; title: string; description: string; language: Language; level: LevelKey; chapters: Chapter[] };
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
  if (!["theory_practice", "mastery", "project"].includes(kind)) throw new Error(`${slug}: unknown kind "${kind}"`);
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
    xp: Number(meta.xp ?? (kind === "project" ? 100 : kind === "mastery" ? 25 : 10)),
    gems: Number(meta.gems ?? (kind === "project" ? 25 : kind === "mastery" ? 5 : 2)),
    theory: sections.theory,
    task: sections.task,
    hint: sections.hint ?? "",
    starter: sections.starter,
    solution: sections.solution,
    setup: sections.setup ?? "",
    tests,
    quiz: parseQuiz(slug, sections.quiz ?? ""),
  };
}

type RawCourse = { step: number; slug: string; title: string; description: string; language?: Language; level?: string; chapters: { slug: string; title: string; lessons: string[] }[] };

export function loadContent(dir = ""): Content {
  const root = join(contentRoot, dir);
  const course = JSON.parse(readFileSync(join(root, "course.json"), "utf8"));
  return {
    path: course.path,
    missions: course.missions ?? [],
    courses: course.courses.map((c: RawCourse) => ({
      ...c,
      language: c.language ?? course.language ?? "javascript",
      level: parseLevel(c),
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

function parseLevel(c: RawCourse): LevelKey {
  if (!c.level) throw new Error(`course ${c.slug}: missing "level" (one of ${LEVEL_KEYS.join(", ")})`);
  if (!LEVEL_KEYS.includes(c.level as LevelKey)) throw new Error(`course ${c.slug}: unknown level "${c.level}"`);
  return c.level as LevelKey;
}

/**
 * Structural rules for levels: every journey has all four levels in order, and every
 * level that has lessons ends with exactly one final project, as its last lesson.
 * Returns a list of problems (empty when the journey is fine).
 */
export function checkLevels(content: Content): string[] {
  const problems: string[] = [];
  const name = content.path.slug;
  const courses = [...content.courses].sort((a, b) => a.step - b.step);
  let prev = -1;
  for (const c of courses) {
    const i = LEVEL_KEYS.indexOf(c.level);
    if (i < prev) problems.push(`${name}: course ${c.slug} (${c.level}) comes after a higher level`);
    prev = Math.max(prev, i);
  }
  for (const level of LEVEL_KEYS) {
    const inLevel = courses.filter((c) => c.level === level);
    if (!inLevel.length) {
      problems.push(`${name}: no course for the ${level} level`);
      continue;
    }
    const lessons = inLevel.flatMap((c) => c.chapters.flatMap((ch) => ch.lessons));
    if (!lessons.length) continue; // level not written yet ("Coming soon")
    const projects = lessons.filter((l) => l.kind === "project");
    if (projects.length !== 1) problems.push(`${name}: the ${level} level has ${projects.length} final projects (needs exactly 1)`);
    if (lessons.at(-1)?.kind !== "project") problems.push(`${name}: the ${level} level must end with its final project`);
  }
  return problems;
}

/** Every journey's content, in JOURNEY_DIRS order. */
export function loadAllContent(): (Content & { dir: string })[] {
  return JOURNEY_DIRS.map((dir) => ({ ...loadContent(dir), dir }));
}
