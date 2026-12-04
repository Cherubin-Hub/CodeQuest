import type { Metadata } from "next";
import Link from "next/link";
import { Check } from "lucide-react";
import { SearchButton } from "@/components/journeys/SearchButton";
import { getJourney } from "@/lib/data";
import {
  ACTIVE_PATH_SLUG,
  ACTIVE_TOPIC_SLUG,
  PATHS,
  SECTIONS,
  type CatalogPath,
  type CatalogTopic,
} from "@/lib/catalog";

export const metadata: Metadata = { title: "Journeys" };

const CARD = "rounded-xl border border-line bg-card shadow-[0_3px_0_0_rgb(0_0_0/0.35)]";

function SoonPill() {
  return (
    <span className="rounded-full bg-card-2 px-2 py-0.5 text-[0.65rem] font-extrabold uppercase tracking-wide text-muted">
      Soon
    </span>
  );
}

export default async function JourneysPage() {
  const journey = await getJourney();
  const course =
    journey?.current?.course ?? journey?.courses.findLast((c) => c.totalLessons > 0) ?? journey?.courses[0];
  const percent = course?.totalLessons ? Math.round((course.completedLessons / course.totalLessons) * 100) : 0;
  const pathDone = journey?.allLessons.filter((l) => l.status === "completed").length ?? 0;
  // The JavaScript topic is the path's first course.
  const jsCourse = journey?.courses.find((c) => c.step === 1);
  const stepsDone = journey?.courses.filter((c) => c.totalLessons > 0 && c.completedLessons === c.totalLessons).length ?? 0;
  const continueHref = journey?.current ? `/lesson/${journey.current.lesson.slug}` : "/";

  return (
    <div className="space-y-8">
      <header className="flex flex-wrap items-center gap-4">
        <h1 className="text-2xl font-black">Journeys</h1>
        <SearchButton />
      </header>

      {journey && course && (
        <section>
          <h2 className="mb-3 text-lg font-extrabold">Continue learning</h2>
          <div className={`${CARD} flex flex-wrap items-center gap-4 p-4`}>
            <span className="text-4xl leading-none" aria-hidden>
              💻
            </span>
            <div className="min-w-0 flex-1">
              <p className="font-extrabold">{journey.path.title}</p>
              <p className="truncate text-sm text-muted">
                Step {course.step} of {journey.path.totalSteps}: {course.title}
              </p>
              <div className="mt-2 h-1.5 max-w-[220px] overflow-hidden rounded-full bg-line">
                <div className="h-full rounded-full bg-primary" style={{ width: `${percent}%` }} />
              </div>
            </div>
            <div className="flex items-center gap-4">
              <Link
                href={continueHref}
                className="btn-3d rounded-xl bg-primary-strong px-7 py-2.5 text-sm font-black tracking-wide text-white"
              >
                CONTINUE
              </Link>
              <Link href="/" className="text-sm font-bold text-primary hover:underline">
                View syllabus
              </Link>
            </div>
          </div>
        </section>
      )}

      <section>
        <h2 className="text-lg font-extrabold">Learning Paths</h2>
        <p className="text-sm text-muted">Courses in order, toward one career goal.</p>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          {PATHS.map((p) => (
            <PathCard
              key={p.slug}
              path={p}
              progress={
                p.slug === ACTIVE_PATH_SLUG && journey
                  ? { stepsDone, totalSteps: journey.path.totalSteps, started: pathDone > 0 }
                  : undefined
              }
            />
          ))}
        </div>
      </section>

      {SECTIONS.map((s) => (
        <section key={s.title}>
          <h2 className="text-lg font-extrabold">{s.title}</h2>
          <p className="text-sm text-muted">{s.blurb}</p>
          <div className="mt-3 grid grid-cols-1 gap-3 min-[420px]:grid-cols-2 md:grid-cols-3">
            {s.topics.map((t) => (
              <TopicCard
                key={t.slug}
                topic={t}
                progress={
                  t.slug === ACTIVE_TOPIC_SLUG && jsCourse
                    ? { done: jsCourse.completedLessons, total: jsCourse.totalLessons }
                    : undefined
                }
              />
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}

function PathCard({
  path,
  progress,
}: {
  path: CatalogPath;
  progress?: { stepsDone: number; totalSteps: number; started: boolean };
}) {
  const body = (
    <>
      <span className="text-4xl leading-none" aria-hidden>
        {path.icon}
      </span>
      <span className="min-w-0 flex-1">
        <span className="flex items-center gap-2 font-extrabold">
          {path.title}
          {progress?.started && (
            <span className="flex h-4 w-4 items-center justify-center rounded bg-success text-white" title="In progress">
              <Check size={12} strokeWidth={4} />
            </span>
          )}
          {!path.available && <SoonPill />}
        </span>
        <span className="mt-0.5 block text-sm text-ink/80">{path.blurb}</span>
        {progress && (
          <span className="mt-2 flex items-center gap-3 text-xs text-muted">
            <span className="h-1.5 w-32 overflow-hidden rounded-full bg-line">
              <span
                className="block h-full rounded-full bg-primary"
                style={{ width: `${Math.round((progress.stepsDone / progress.totalSteps) * 100)}%` }}
              />
            </span>
            {progress.stepsDone}/{progress.totalSteps} steps
          </span>
        )}
      </span>
    </>
  );

  return path.available ? (
    <Link href="/" className={`${CARD} flex gap-4 p-4 transition-colors hover:border-primary/60`}>
      {body}
    </Link>
  ) : (
    <div className={`${CARD} flex gap-4 p-4 opacity-80`} aria-disabled>
      {body}
    </div>
  );
}

function TopicCard({ topic, progress }: { topic: CatalogTopic; progress?: { done: number; total: number } }) {
  const subtitle = progress
    ? `${progress.done}/${progress.total} lessons`
    : topic.available
      ? "Available"
      : (topic.note ?? "Coming soon");

  const body = (
    <>
      <span
        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-[0.7rem] font-black"
        style={{ background: topic.color, color: topic.ink ?? "#fff" }}
        aria-hidden
      >
        {topic.badge}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-sm font-extrabold">{topic.title}</span>
        <span className={`block truncate text-xs ${topic.available ? "text-primary" : "text-muted"}`}>{subtitle}</span>
      </span>
      {progress && progress.done > 0 && (
        <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded bg-success text-white" title="In progress">
          <Check size={13} strokeWidth={4} />
        </span>
      )}
    </>
  );

  return topic.available ? (
    <Link href="/" className={`${CARD} flex items-center gap-3 p-3 transition-colors hover:border-primary/60`}>
      {body}
    </Link>
  ) : (
    <div className={`${CARD} flex items-center gap-3 p-3 opacity-75`} aria-disabled>
      {body}
    </div>
  );
}
