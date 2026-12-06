/**
 * Skill levels. Every journey is split into these four levels, in order. Each course
 * belongs to one level (a level can span several courses), and every level ends with a
 * final project: a lesson of kind "project" that is the last lesson of the level.
 *
 * Lessons unlock in order across the whole journey, so a level opens only after the
 * previous level's final project is passed. Mirrors the `level` check in SQL.
 */
export const LEVELS = [
  { key: "beginner", title: "Beginner", icon: "🌱", blurb: "The core building blocks, one small step at a time." },
  { key: "intermediate", title: "Intermediate", icon: "🔥", blurb: "Combine the basics into bigger, real-world programs." },
  { key: "advanced", title: "Advanced", icon: "⚡", blurb: "Patterns, performance and the tools professionals use." },
  { key: "expert", title: "Expert", icon: "👑", blurb: "Design and ship complete projects on your own." },
] as const;

export type LevelKey = (typeof LEVELS)[number]["key"];

export const LEVEL_KEYS: readonly LevelKey[] = LEVELS.map((l) => l.key);

export function levelInfo(key: string) {
  return LEVELS.find((l) => l.key === key) ?? LEVELS[0];
}
