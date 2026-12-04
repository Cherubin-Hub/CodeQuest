import type { Metadata } from "next";
import { getJourney, getProfile } from "@/lib/data";
import { PathHeaderCard } from "@/components/journey/PathHeaderCard";
import { ChapterList } from "@/components/journey/ChapterList";
import { StatsBar } from "@/components/rail/RightRail";

export const metadata: Metadata = { title: "Journey" };

export default async function JourneyPage() {
  const [journey, profile] = await Promise.all([getJourney(), getProfile()]);

  if (!journey || journey.courses.length === 0) {
    return (
      <div className="rounded-xl border border-line bg-card p-6 text-center">
        <h1 className="text-xl font-black">No content yet</h1>
        <p className="mt-2 text-sm text-muted">
          Run <code>supabase/seed.sql</code> against your database to load the JavaScript course.
        </p>
      </div>
    );
  }

  // Show the course the learner is on (or the last one when everything is done).
  const course = journey.current?.course ?? journey.courses.findLast((c) => c.totalLessons > 0) ?? journey.courses[0];

  return (
    <div className="space-y-3">
      <div className="lg:hidden">
        <StatsBar profile={profile} />
      </div>
      <PathHeaderCard
        pathTitle={journey.path.title}
        totalSteps={journey.path.totalSteps}
        course={course}
        current={journey.current}
        completedToday={journey.completedToday}
        dailyGoal={profile.daily_goal}
      />
      <ChapterList
        chapters={course.chapters}
        openChapterId={journey.current?.course.id === course.id ? journey.current.chapter.id : undefined}
      />
      {journey.courses
        .filter((c) => c.step > course.step)
        .slice(0, 3)
        .map((c) => (
          <div key={c.id} className="rounded-xl border border-dashed border-line px-5 py-4 opacity-60">
            <p className="text-[0.7rem] font-extrabold uppercase tracking-wider text-muted">
              Step {c.step} of {journey.path.totalSteps}
            </p>
            <p className="text-lg font-extrabold">{c.title}</p>
            <p className="text-sm text-muted">{c.totalLessons ? `${c.totalLessons} lessons` : "Coming soon"}</p>
          </div>
        ))}
    </div>
  );
}
