// Game rules shared by the UI. Keep levelForXp in sync with public.level_for_xp() in SQL.

export const APP_NAME = "CodeQuest";

/** Level L is reached at 50 * L * (L - 1) total XP. */
export function xpForLevel(level: number) {
  return 50 * level * (level - 1);
}

export function levelForXp(xp: number) {
  return Math.max(1, Math.floor((1 + Math.sqrt(1 + (4 * Math.max(xp, 0)) / 50)) / 2));
}

const LEVEL_TITLES = [
  "Newbie",
  "Script Kid",
  "Bug Hunter",
  "Coder",
  "Hacker",
  "Developer",
  "Engineer",
  "Architect",
  "Wizard",
  "Legend",
];

export function levelTitle(level: number) {
  return LEVEL_TITLES[Math.min(level, LEVEL_TITLES.length) - 1];
}

export function levelProgress(xp: number) {
  const level = levelForXp(xp);
  const start = xpForLevel(level);
  const end = xpForLevel(level + 1);
  return {
    level,
    title: levelTitle(level),
    toNext: end - xp,
    percent: Math.round(((xp - start) / (end - start)) * 100),
  };
}

const LEAGUES = [
  { name: "Bronze", minLevel: 1, color: "#c27c4a" },
  { name: "Silver", minLevel: 3, color: "#a9b4c2" },
  { name: "Gold", minLevel: 5, color: "#f5b301" },
  { name: "Challenger", minLevel: 7, color: "#ef4444" },
  { name: "Legendary", minLevel: 9, color: "#a855f7" },
];

export function leagueForLevel(level: number) {
  return [...LEAGUES].reverse().find((l) => level >= l.minLevel) ?? LEAGUES[0];
}

/** Today's date (YYYY-MM-DD) in a given IANA time zone. */
export function todayIn(timezone: string, date = new Date()) {
  try {
    return new Intl.DateTimeFormat("en-CA", { timeZone: timezone }).format(date);
  } catch {
    return date.toISOString().slice(0, 10);
  }
}

/** A streak only counts if the learner was active today or yesterday. */
export function liveStreak(streak: number, lastActive: string | null, timezone: string) {
  if (!lastActive) return 0;
  const today = todayIn(timezone);
  const yesterday = todayIn(timezone, new Date(Date.now() - 86_400_000));
  return lastActive === today || lastActive === yesterday ? streak : 0;
}

export const AVATAR_COLORS: Record<string, string> = {
  blue: "#2aa7dd",
  green: "#22c55e",
  orange: "#f97316",
  pink: "#ec4899",
  purple: "#a855f7",
  gold: "#f5b301",
};

// ---- Calendar helpers (dates are "YYYY-MM-DD" strings in the learner's time zone) ----

/** Shift a YYYY-MM-DD date by whole days. */
export function addDays(date: string, days: number) {
  const d = new Date(`${date}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

/** 0 = Sunday … 6 = Saturday. */
export function weekdayOf(date: string) {
  return new Date(`${date}T00:00:00Z`).getUTCDay();
}

/** Streak milestones the learner works towards. */
export const STREAK_MILESTONES = [3, 7, 14, 30, 50, 100, 200, 365];

export function nextStreakMilestone(streak: number) {
  return STREAK_MILESTONES.find((m) => m > streak) ?? Math.ceil((streak + 1) / 100) * 100;
}
