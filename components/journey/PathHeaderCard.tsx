import { LearningLink as Link } from "@/components/ui/LearningLink";
import { ChevronRight } from "lucide-react";
import { ProgressBar, SegmentBar } from "@/components/ui/ProgressBar";
import type { ChapterView, CourseView, LessonSummary } from "@/lib/types";
import { HeaderButtons } from "./HeaderButtons";

export function PathHeaderCard({
  pathTitle,
  totalSteps,
  course,
  current,
  completedToday,
  dailyGoal,
}: {
  pathTitle: string;
  totalSteps: number;
  course: CourseView;
  current: { course: CourseView; chapter: ChapterView; lesson: LessonSummary } | null;
  completedToday: number;
  dailyGoal: number;
}) {
  const pct = course.totalLessons ? Math.round((course.completedLessons / course.totalLessons) * 100) : 0;
  const chapter = current?.chapter ?? course.chapters.at(-1);
  const goalDone = Math.min(completedToday, dailyGoal);

  return (
    <section className="rounded-xl border border-line bg-card px-4 pb-3 pt-4">
      <div className="flex items-center justify-between gap-2">
        <p className="flex items-center gap-1 text-xs font-bold">
          <span className="text-primary">{pathTitle}</span>
          <ChevronRight size={12} className="text-muted" />
          <span className="text-ink/90">
            Step {course.step} of {totalSteps}
          </span>
        </p>
        <HeaderButtons cheatSheet={chapter?.cheat_sheet_md ?? ""} chapterTitle={chapter?.title ?? ""} />
      </div>

      <div className="mt-2 flex items-end justify-between gap-3">
        <div className="min-w-0">
          <h1 className="truncate text-lg font-extrabold">{current?.lesson.title ?? "Course complete! 🎉"}</h1>
          <p className="text-xs text-muted">
            {chapter ? `Chapter ${chapter.position} · ` : ""}
            {course.completedLessons}/{course.totalLessons} lessons · {pct}%
          </p>
        </div>
        {current ? (
          <Link
            href={`/lesson/${current.lesson.slug}`}
            className="btn-3d shrink-0 rounded-lg bg-primary-strong px-7 py-2 text-sm font-extrabold text-white"
          >
            Continue
          </Link>
        ) : (
          <span className="shrink-0 rounded-lg bg-success-soft px-4 py-2 text-sm font-extrabold text-success">Completed</span>
        )}
      </div>

      <ProgressBar value={pct} className="mt-3" height={4} />

      <div className="mt-3 flex items-center gap-3" title="Daily goal: lessons completed today">
        <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden>
          <circle cx="8" cy="8" r="7" fill="none" stroke="var(--color-primary)" strokeWidth="2" />
          <circle cx="8" cy="8" r="3.5" fill="none" stroke="var(--color-primary)" strokeWidth="2" />
          <circle cx="8" cy="8" r="1" fill="var(--color-primary)" />
        </svg>
        <SegmentBar total={dailyGoal} filled={goalDone} />
        <span className="text-xs font-extrabold text-primary">
          {goalDone} / {dailyGoal}
        </span>
      </div>
    </section>
  );
}
