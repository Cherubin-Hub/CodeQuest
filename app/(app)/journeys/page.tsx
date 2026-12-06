import type { Metadata } from "next";
import Link from "next/link";
import { Check } from "lucide-react";
import { setJourney } from "@/app/actions";
import { SearchButton } from "@/components/journeys/SearchButton";
import { getJourney, getJourneySummaries, getProfile, type JourneySummary } from "@/lib/data";
import { JOURNEY_ICONS, PATHS, SECTIONS, type CatalogPath, type CatalogTopic } from "@/lib/catalog";
import { levelInfo } from "@/lib/levels";

export const metadata: Metadata = { title: "Journeys" };

const CARD = "rounded-xl border border-line bg-card shadow-[0_3px_0_0_rgb(0_0_0/0.35)]";

function SoonPill() {
  return (
    <span className="rounded-full bg-card-2 px-2 py-0.5 text-[0.65rem] font-extrabold uppercase tracking-wide text-muted">
      Soon
    </span>
  );
}

function DoneBadge({ size = 16 }: { size?: number }) {
  return (
    <span
      className="flex shrink-0 items-center justify-center rounded bg-success text-white"
      style={{ width: size, height: size }}
      title="In progress"
    >
      <Check size={size - 4} strokeWidth={4} />
    </span>
  );
}

/** Wraps an available card in a form that switches the learner's journey. */
function JourneyForm({ journey, className, children }: { journey: string; className: string; children: React.ReactNode }) {
  return (
    <form action={setJourney.bind(null, journey)}>
      <button type="submit" className={`${className} w-full text-left transition-colors hover:border-primary/60`}>
        {children}
      </button>
    </form>
  );
}

export default async function JourneysPage() {
  const [profile, journey, summaries] = await Promise.all([getProfile(), getJourney(), getJourneySummaries()]);
  const bySlug = new Map(summaries.map((s) => [s.slug, s]));
  const current = journey ? bySlug.get(journey.path.slug) : undefined;
  const continueHref = journey?.current ? `/lesson/${journey.current.lesson.slug}` : "/";

  return (
    <div className="space-y-8">
      <header className="flex flex-wrap items-center gap-4">
        <h1 className="text-2xl font-black">Journeys</h1>
        <SearchButton />
      </header>

      {journey && current && (
        <section>
          <h2 className="mb-3 text-lg font-extrabold">Continue learning</h2>
          <div className={`${CARD} flex flex-wrap items-center gap-4 p-4`}>
            <span className="text-4xl leading-none" aria-hidden>
              {JOURNEY_ICONS[current.slug] ?? "📘"}
            </span>
            <div className="min-w-0 flex-1">
              <p className="font-extrabold">{current.title}</p>
              <p className="truncate text-sm text-muted">
                {levelInfo(current.level).title} · Step {current.step} of {current.totalSteps}: {current.courseTitle}
              </p>
              <div className="mt-2 h-1.5 max-w-[220px] overflow-hidden rounded-full bg-line">
                <div className="h-full rounded-full bg-primary" style={{ width: `${current.coursePercent}%` }} />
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
              summary={p.journey ? bySlug.get(p.journey) : undefined}
              isCurrent={p.journey === profile.current_path}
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
              <TopicCard key={t.slug} topic={t} summary={t.journey ? bySlug.get(t.journey) : undefined} />
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}

function PathCard({ path, summary, isCurrent }: { path: CatalogPath; summary?: JourneySummary; isCurrent: boolean }) {
  const live = path.available && path.journey && summary;
  const body = (
    <span className="flex gap-4">
      <span className="text-4xl leading-none" aria-hidden>
        {path.icon}
      </span>
      <span className="min-w-0 flex-1">
        <span className="flex items-center gap-2 font-extrabold">
          {path.title}
          {summary && summary.completedLessons > 0 && <DoneBadge />}
          {isCurrent && (
            <span className="rounded-full bg-primary-soft px-2 py-0.5 text-[0.65rem] font-extrabold uppercase text-primary">
              Current
            </span>
          )}
          {!path.available && <SoonPill />}
        </span>
        <span className="mt-0.5 block text-sm text-ink/80">{path.blurb}</span>
        {summary && (
          <span className="mt-2 flex items-center gap-3 text-xs text-muted">
            <span className="h-1.5 w-32 overflow-hidden rounded-full bg-line">
              <span
                className="block h-full rounded-full bg-primary"
                style={{ width: `${summary.totalLessons ? Math.round((summary.completedLessons / summary.totalLessons) * 100) : 0}%` }}
              />
            </span>
            {summary.completedLessons}/{summary.totalLessons} lessons
          </span>
        )}
      </span>
    </span>
  );

  return live ? (
    <JourneyForm journey={path.journey!} className={`${CARD} block p-4`}>
      {body}
    </JourneyForm>
  ) : (
    <div className={`${CARD} p-4 opacity-80`} aria-disabled>
      {body}
    </div>
  );
}

function TopicCard({ topic, summary }: { topic: CatalogTopic; summary?: JourneySummary }) {
  const live = topic.available && topic.journey && summary;
  const subtitle = summary
    ? `${summary.completedLessons}/${summary.totalLessons} lessons`
    : topic.available
      ? "Available"
      : (topic.note ?? "Coming soon");

  const body = (
    <span className="flex items-center gap-3">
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
      {summary && summary.completedLessons > 0 && <DoneBadge size={20} />}
    </span>
  );

  return live ? (
    <JourneyForm journey={topic.journey!} className={`${CARD} block p-3`}>
      {body}
    </JourneyForm>
  ) : (
    <div className={`${CARD} p-3 opacity-75`} aria-disabled>
      {body}
    </div>
  );
}
