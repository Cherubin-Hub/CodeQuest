import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { createClient } from "./supabase/server";
import { isSupabaseConfigured } from "./supabase/env";
import { todayIn } from "./game";
import { LEVELS, type LevelKey } from "./levels";
import { LATEST_NEWS } from "./news";
import type {
  ChapterView,
  CourseView,
  DailyMission,
  LeaderboardRow,
  Language,
  LessonFull,
  LessonKind,
  LessonSummary,
  Profile,
} from "./types";

/** Signed-in user's profile, or redirect to /login. Deduped per request. */
export const getProfile = cache(async (): Promise<Profile> => {
  if (!isSupabaseConfigured) redirect("/login");
  const supabase = await createClient();
  const { data: claims } = await supabase.auth.getClaims();
  const userId = claims?.claims?.sub;
  if (!userId) redirect("/login");

  const { data, error } = await supabase.from("profiles").select("*").eq("id", userId).single();
  if (error || !data) redirect("/login?error=profile");
  return data as Profile;
});

export const getNewsStatus = cache(async () => {
  const profile = await getProfile();
  const supabase = await createClient();
  const { data } = await supabase.from("news_receipts").select("release_id")
    .eq("user_id", profile.id).eq("release_id", LATEST_NEWS.id).maybeSingle();
  return { userId: profile.id, unread: !data };
});

type RawLesson = { id: string; slug: string; title: string; kind: LessonKind; position: number; chapter_id: string };
type RawChapter = {
  id: string;
  slug: string;
  title: string;
  position: number;
  cheat_sheet_md: string | null;
  lessons: RawLesson[];
};
type RawCourse = {
  id: string;
  slug: string;
  step: number;
  title: string;
  description: string | null;
  language: Language;
  level: LevelKey;
  chapters: RawChapter[];
};

/** One skill level of a journey, with the learner's progress through it. */
export type LevelView = {
  key: LevelKey;
  title: string;
  icon: string;
  blurb: string;
  totalLessons: number;
  completedLessons: number;
  /** completed: final project passed · current: the level the learner is on · locked: not reached yet. */
  status: "completed" | "current" | "locked";
  /** True when no lessons are written for this level yet. */
  comingSoon: boolean;
  /** The level's final project, when it exists. */
  project: LessonSummary | null;
};

export type Journey = {
  path: { id: string; slug: string; title: string; totalSteps: number };
  courses: CourseView[];
  levels: LevelView[];
  current: { course: CourseView; chapter: ChapterView; lesson: LessonSummary } | null;
  allLessons: (LessonSummary & { chapterTitle: string; courseTitle: string })[];
  completedToday: number;
};

export const DEFAULT_PATH = "software-engineer";

const JOURNEY_SELECT =
  "id, slug, title, courses(id, slug, step, title, description, language, level, chapters(id, slug, title, position, cheat_sheet_md, lessons(id, slug, title, kind, position, chapter_id)))";

/**
 * A learning path with every lesson's status (completed / current / locked).
 * Defaults to the learner's current journey; falls back to the default path.
 */
export const getJourney = cache(async (pathSlug?: string): Promise<Journey | null> => {
  const profile = await getProfile();
  const supabase = await createClient();
  const wanted = pathSlug ?? profile.current_path ?? DEFAULT_PATH;

  const [{ data: found }, { data: progress }] = await Promise.all([
    supabase.from("paths").select(JOURNEY_SELECT).eq("slug", wanted).maybeSingle(),
    supabase.from("lesson_progress").select("lesson_id, completed_at").eq("user_id", profile.id),
  ]);
  const path =
    found ??
    (wanted !== DEFAULT_PATH
      ? (await supabase.from("paths").select(JOURNEY_SELECT).eq("slug", DEFAULT_PATH).maybeSingle()).data
      : null);
  if (!path) return null;

  const done = new Set((progress ?? []).map((p) => p.lesson_id as string));
  const today = todayIn(profile.timezone);
  const completedToday = (progress ?? []).filter(
    (p) => todayIn(profile.timezone, new Date(p.completed_at as string)) === today,
  ).length;

  const rawCourses = ((path.courses ?? []) as RawCourse[]).sort((a, b) => a.step - b.step);
  let current: Journey["current"] = null;
  const allLessons: Journey["allLessons"] = [];

  // Lessons unlock one by one across the whole journey (so a level opens only after the
  // previous level's final project); the first unfinished lesson after the furthest finished one
  // is "current". Unfinished lessons before that point (lessons added after the learner passed
  // them) are open too, without moving the learner back.
  const order = rawCourses.flatMap((c) =>
    [...c.chapters].sort((a, b) => a.position - b.position).flatMap((ch) => [...ch.lessons].sort((a, b) => a.position - b.position)),
  );
  let furthestDone = -1;
  order.forEach((l, i) => {
    if (done.has(l.id)) furthestDone = i;
  });
  const opened = new Set(order.slice(0, furthestDone).map((l) => l.id));
  let currentId: string | null = null;
  let foundCurrent = false;
  const courses: CourseView[] = rawCourses.map((c) => {
    const chapters: ChapterView[] = c.chapters
      .sort((a, b) => a.position - b.position)
      .map((ch) => {
        const lessons: LessonSummary[] = ch.lessons
          .sort((a, b) => a.position - b.position)
          .map((l) => {
            let status: LessonSummary["status"] = "locked";
            if (done.has(l.id)) status = "completed";
            else if (opened.has(l.id)) status = "current";
            else if (!foundCurrent) {
              status = "current";
              foundCurrent = true;
              currentId = l.id;
            }
            return { ...l, status };
          });
        return {
          id: ch.id,
          slug: ch.slug,
          title: ch.title,
          position: ch.position,
          cheat_sheet_md: ch.cheat_sheet_md,
          lessons,
          completed: lessons.filter((l) => l.status === "completed").length,
        };
      });
    const totalLessons = chapters.reduce((n, ch) => n + ch.lessons.length, 0);
    const completedLessons = chapters.reduce((n, ch) => n + ch.completed, 0);
    const course: CourseView = { ...c, chapters, totalLessons, completedLessons };

    for (const ch of chapters) {
      for (const l of ch.lessons) {
        allLessons.push({ ...l, chapterTitle: ch.title, courseTitle: c.title });
        if (l.id === currentId) current = { course, chapter: ch, lesson: l };
      }
    }
    return course;
  });

  const levels: LevelView[] = LEVELS.map((lv) => {
    const inLevel = courses.filter((c) => c.level === lv.key);
    const lessons = inLevel.flatMap((c) => c.chapters.flatMap((ch) => ch.lessons));
    const completedLessons = lessons.filter((l) => l.status === "completed").length;
    return {
      ...lv,
      totalLessons: lessons.length,
      completedLessons,
      status: "locked" as LevelView["status"],
      comingSoon: lessons.length === 0,
      project: lessons.findLast((l) => l.kind === "project") ?? null,
    };
  });
  // The current level is the first one that is not finished (or the last written one when all are done).
  const firstOpen = levels.findIndex((lv) => lv.comingSoon || lv.completedLessons < lv.totalLessons);
  levels.forEach((lv, i) => {
    if (firstOpen < 0 || i < firstOpen) lv.status = "completed";
    else if (i === firstOpen && !lv.comingSoon) lv.status = "current";
  });

  return {
    path: { id: path.id, slug: path.slug, title: path.title, totalSteps: courses.length },
    courses,
    levels,
    current,
    allLessons,
    completedToday,
  };
});

export const getDailyMissions = cache(async (): Promise<DailyMission[]> => {
  const supabase = await createClient();
  const { data } = await supabase.rpc("get_daily_missions");
  return (data ?? []) as DailyMission[];
});

export const getLeaderboard = cache(async (): Promise<LeaderboardRow[]> => {
  const supabase = await createClient();
  const { data } = await supabase.rpc("weekly_leaderboard", { p_limit: 50 });
  return ((data ?? []) as LeaderboardRow[]).map((r) => ({ ...r, weekly_xp: Number(r.weekly_xp), rank: Number(r.rank) }));
});

export async function getLesson(slug: string): Promise<LessonFull | null> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("lessons")
    .select(
      "id, slug, title, kind, position, theory_md, task_md, hint, starter_code, setup_code, tests, quiz, xp_reward, gem_reward, chapter_id, chapters(courses(language, paths(slug)))",
    )
    .eq("slug", slug)
    .maybeSingle();
  if (!data) return null;
  const { chapters, ...lesson } = data as unknown as Omit<LessonFull, "language" | "path_slug"> & {
    chapters: { courses: { language: Language; paths: { slug: string } | null } | null } | null;
  };
  return {
    ...lesson,
    language: chapters?.courses?.language ?? "javascript",
    path_slug: chapters?.courses?.paths?.slug ?? DEFAULT_PATH,
  };
}

export type JourneySummary = {
  slug: string;
  title: string;
  language: Language;
  totalSteps: number;
  totalLessons: number;
  completedLessons: number;
  /** Skill level of the course the learner is on. */
  level: LevelKey;
  /** First course with lessons left (or the last one), for "Step N of M: title". */
  step: number;
  courseTitle: string;
  coursePercent: number;
  /** When the learner last completed a lesson in this journey (ISO time), or null if never. */
  lastActiveAt: string | null;
};

/** Every journey with the learner's progress — for the journey switcher and catalog. */
export const getJourneySummaries = cache(async (): Promise<JourneySummary[]> => {
  const profile = await getProfile();
  const supabase = await createClient();
  const [{ data: paths }, { data: progress }] = await Promise.all([
    supabase.from("paths").select("slug, title, courses(step, title, language, level, chapters(lessons(id)))"),
    supabase.from("lesson_progress").select("lesson_id, completed_at").eq("user_id", profile.id),
  ]);
  const doneAt = new Map((progress ?? []).map((p) => [p.lesson_id as string, p.completed_at as string]));
  const done = new Set(doneAt.keys());
  type RawPath = {
    slug: string;
    title: string;
    courses: { step: number; title: string; language: Language; level: LevelKey; chapters: { lessons: { id: string }[] }[] }[];
  };
  return ((paths ?? []) as RawPath[]).map((p) => {
    let lastActiveAt: string | null = null;
    for (const c of p.courses)
      for (const ch of c.chapters)
        for (const l of ch.lessons) {
          const at = doneAt.get(l.id);
          if (at && (!lastActiveAt || at > lastActiveAt)) lastActiveAt = at;
        }
    const courses = [...p.courses]
      .sort((a, b) => a.step - b.step)
      .map((c) => {
        const ids = c.chapters.flatMap((ch) => ch.lessons.map((l) => l.id));
        return { ...c, total: ids.length, completed: ids.filter((id) => done.has(id)).length };
      });
    const current =
      courses.find((c) => c.total > 0 && c.completed < c.total) ?? courses.findLast((c) => c.total > 0) ?? courses[0];
    return {
      slug: p.slug,
      title: p.title,
      language: courses[0]?.language ?? "javascript",
      totalSteps: courses.length,
      totalLessons: courses.reduce((n, c) => n + c.total, 0),
      completedLessons: courses.reduce((n, c) => n + c.completed, 0),
      level: current?.level ?? "beginner",
      step: current?.step ?? 1,
      courseTitle: current?.title ?? "",
      coursePercent: current?.total ? Math.round((current.completed / current.total) * 100) : 0,
      lastActiveAt,
    };
  });
});

export async function getCompletedLessons(limit = 10) {
  const profile = await getProfile();
  const supabase = await createClient();
  const { data } = await supabase
    .from("lesson_progress")
    .select("completed_at, xp_earned, lessons(slug, title, kind)")
    .eq("user_id", profile.id)
    .order("completed_at", { ascending: false })
    .limit(limit);
  return (data ?? []) as unknown as {
    completed_at: string;
    xp_earned: number;
    lessons: { slug: string; title: string; kind: LessonKind } | null;
  }[];
}

/**
 * Days (YYYY-MM-DD, learner's time zone) on which the learner completed at least
 * one new lesson — the same activity that keeps a streak alive. Sorted ascending.
 */
export const getActiveDays = cache(async (): Promise<string[]> => {
  const profile = await getProfile();
  const supabase = await createClient();
  const { data } = await supabase
    .from("lesson_progress")
    .select("completed_at")
    .eq("user_id", profile.id)
    .order("completed_at", { ascending: true });
  const days = new Set((data ?? []).map((r) => todayIn(profile.timezone, new Date(r.completed_at as string))));
  return [...days].sort();
});
