import type { Metadata } from "next";
import Link from "next/link";
import { LearningLink } from "@/components/ui/LearningLink";
import { SearchButton } from "@/components/journeys/SearchButton";
import { CARD, PathCard, TopicCard } from "@/components/journeys/CatalogCards";
import { TechLogo } from "@/components/journeys/TechLogo";
import { getJourney, getJourneySummaries, getProfile } from "@/lib/data";
import { JOURNEY_ICONS, PATHS, SECTIONS, journeyTopic } from "@/lib/catalog";
import { levelInfo } from "@/lib/levels";

export const metadata: Metadata = { title: "Journeys" };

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
            {journeyTopic(current.slug) ? (
              <TechLogo topic={journeyTopic(current.slug)!} size={52} />
            ) : (
              <span className="text-4xl leading-none" aria-hidden>
                {JOURNEY_ICONS[current.slug] ?? "📘"}
              </span>
            )}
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
              <LearningLink
                href={continueHref}
                className="btn-3d rounded-xl bg-primary-strong px-7 py-2.5 text-sm font-black tracking-wide text-white"
              >
                CONTINUE
              </LearningLink>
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
