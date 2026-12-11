import type { LessonTest } from "./runner/harness";
import type { LevelKey } from "./levels";

export type Profile = {
  id: string;
  username: string;
  display_name: string | null;
  avatar_seed: string;
  timezone: string;
  xp: number;
  level: number;
  gems: number;
  energy: number;
  streak_current: number;
  streak_best: number;
  last_active_date: string | null;
  daily_goal: number;
  current_path: string;
};

export type Language = "javascript" | "python" | "sql" | "react" | "typescript" | "react-native" | "html" | "tailwind" | "node" | "nextjs" | "angular" | "vue" | "php" | "django" | "aspnet" | "terminal" | "powershell" | "git" | "docker" | "kubernetes" | "dart" | "flutter" | "swift" | "swiftui" | "kotlin" | "java" | "csharp" | "go" | "ruby" | "lua" | "postgresql" | "r" | "excel" | "powerbi" | "prompt";

/** "project" = the final project that ends a skill level. */
export type LessonKind = "theory_practice" | "mastery" | "project";
export type LessonStatus = "completed" | "current" | "locked";

export type LessonSummary = {
  id: string;
  slug: string;
  title: string;
  kind: LessonKind;
  position: number;
  chapter_id: string;
  status: LessonStatus;
};

export type ChapterView = {
  id: string;
  slug: string;
  title: string;
  position: number;
  cheat_sheet_md: string | null;
  lessons: LessonSummary[];
  completed: number;
};

export type CourseView = {
  id: string;
  slug: string;
  step: number;
  title: string;
  description: string | null;
  language: Language;
  level: LevelKey;
  chapters: ChapterView[];
  totalLessons: number;
  completedLessons: number;
};

export type QuizQuestion = { question: string; choices: string[]; answer: number; explain: string };

export type LessonFull = {
  id: string;
  slug: string;
  title: string;
  kind: LessonKind;
  position: number;
  theory_md: string;
  task_md: string;
  hint: string | null;
  starter_code: string;
  /** SQL lessons: script that builds the starting database. Empty otherwise. */
  setup_code: string;
  tests: LessonTest[];
  /** Multiple-choice questions shown before the code editor; empty for most lessons. */
  quiz: QuizQuestion[];
  xp_reward: number;
  gem_reward: number;
  chapter_id: string;
  language: Language;
  path_slug: string;
};

export type DailyMission = {
  id: string;
  code: string;
  title: string;
  target: number;
  xp_reward: number;
  gem_reward: number;
  progress: number;
  claimed: boolean;
};

export type LeaderboardRow = {
  user_id: string;
  username: string;
  display_name: string | null;
  avatar_seed: string;
  level: number;
  weekly_xp: number;
  rank: number;
  is_me: boolean;
};

export type CompleteLessonResult =
  | { already_completed: true }
  | {
      already_completed: false;
      xp_earned: number;
      gems_earned: number;
      boosted: boolean;
      xp: number;
      level: number;
      leveled_up: boolean;
      gems: number;
      streak: number;
      /** Set when the lesson was a final project: the skill level it completed. */
      level_completed?: LevelKey | null;
    };
