import type { Metadata } from "next";
import { getJourney } from "@/lib/data";
import { QuestRoad } from "@/components/journey/QuestRoad";
import { LevelLadder } from "@/components/journey/LevelLadder";
import { levelInfo } from "@/lib/levels";

export const metadata: Metadata = { title: "Journey" };

export default async function JourneyPage() {
  const journey = await getJourney();

  if (!journey || journey.courses.length === 0) {
    return (
      <div className="rounded-[18px] border-2 border-line bg-card p-6 text-center">
        <h1 className="text-xl font-black">No content yet</h1>
        <p className="mt-2 text-sm text-muted">
          Run <code>supabase/seed.sql</code> against your database to load the courses.
        </p>
      </div>
    );
  }

  // Show the course the learner is on (or the last one when everything is done).
  const course = journey.current?.course ?? journey.courses.findLast((c) => c.totalLessons > 0) ?? journey.courses[0];
  const onThisCourse = journey.current?.course.id === course.id;

  return (
    <div className="pb-16">
      <QuestRoad
        heading={`${journey.path.title} · ${levelInfo(course.level).title} · Step ${course.step} of ${journey.path.totalSteps}`.toUpperCase()}
        chapters={course.chapters}
        current={onThisCourse && journey.current ? { chapterId: journey.current.chapter.id, lesson: journey.current.lesson } : null}
        completed={course.completedLessons}
        total={course.totalLessons}
        levels={<LevelLadder levels={journey.levels} />}
      />

      {journey.courses
        .filter((c) => c.step > course.step)
        .map((c, i) => (
          <div
            key={c.id}
            className="qr-rise mt-[34px] flex items-center gap-3.5 rounded-[18px] border-2 border-dashed border-line px-[18px] py-3.5 opacity-70"
            style={{ "--i": 9 + i } as React.CSSProperties}
          >
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-[14px] bg-locked text-lg text-locked-ink shadow-[0_4px_0_var(--color-locked-strong)]">
              🔒
            </span>
            <div className="min-w-0">
              <p className="text-[11px] font-extrabold tracking-[0.08em] text-muted">
                {levelInfo(c.level).title.toUpperCase()} · STEP {c.step} OF {journey.path.totalSteps}
              </p>
              <p className="truncate text-[17px] font-black">{c.title}</p>
              <p className="text-[13px] text-muted">
                {c.totalLessons ? `${c.totalLessons} lessons in this course` : "Coming soon"}
                {journey.courses.findLast((x) => x.level === c.level)?.id === c.id && " · ends with a 🏆 final project"}
              </p>
              {c.totalLessons > 0 && (
                <p className="mt-1 text-[12px] text-muted">
                  {journey.levels.find((level) => level.key === c.level)?.totalLessons} lessons across the {levelInfo(c.level).title} level
                </p>
              )}
            </div>
          </div>
        ))}
    </div>
  );
}
