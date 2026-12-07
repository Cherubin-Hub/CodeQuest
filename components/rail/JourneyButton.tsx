"use client";

import Link from "next/link";
import { Terminal } from "lucide-react";
import { setJourney } from "@/app/actions";
import type { JourneySummary } from "@/lib/data";
import { JOURNEY_ICONS, journeyTopic } from "@/lib/catalog";
import { TechLogo } from "@/components/journeys/TechLogo";
import { StatPopover } from "./StatPopover";
import { levelInfo } from "@/lib/levels";

/** Path icon in the top bar: the current journey, other started journeys, and a link to browse. */
export function JourneyButton({ current, others }: { current: JourneySummary; others: JourneySummary[] }) {
  return (
    <StatPopover
      label="My journeys"
      triggerClassName="text-primary"
      panelClassName="w-[310px] p-4"
      trigger={
        journeyTopic(current.slug) ? (
          <TechLogo topic={journeyTopic(current.slug)!} size={24} />
        ) : current.slug !== "software-engineer" && JOURNEY_ICONS[current.slug] ? (
          <span className="text-lg leading-none" aria-hidden>
            {JOURNEY_ICONS[current.slug]}
          </span>
        ) : (
          <Terminal size={20} />
        )
      }
    >
      {(close) => (
        <>
          <h3 className="text-lg font-black">My Journeys</h3>

          <Link
            href="/"
            onClick={close}
            className="tech-card mt-3 flex items-center gap-3 rounded-xl border border-line-2 bg-card-2 p-3"
            style={{ "--brand": journeyTopic(current.slug)?.color } as React.CSSProperties}
          >
            <JourneyIcon slug={current.slug} size={40} />
            <span className="min-w-0 flex-1">
              <span className="block font-extrabold">{current.title}</span>
              <span className="block truncate text-xs text-muted">
                {levelInfo(current.level).title} · Step {current.step} of {current.totalSteps}: {current.courseTitle}
              </span>
              <span className="mt-1.5 block h-1.5 overflow-hidden rounded-full bg-line">
                <span className="block h-full rounded-full bg-primary" style={{ width: `${current.coursePercent}%` }} />
              </span>
            </span>
          </Link>

          {others.length > 0 && (
            <ul className="mt-3 space-y-1">
              {others.map((j) => (
                <li key={j.slug}>
                  <form action={setJourney.bind(null, j.slug)}>
                    <button
                      type="submit"
                      className="tech-card flex w-full items-center gap-3 rounded-lg border border-transparent px-2 py-1.5 text-left hover:bg-card-2"
                      style={{ "--brand": journeyTopic(j.slug)?.color } as React.CSSProperties}
                    >
                      <JourneyIcon slug={j.slug} size={32} />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-extrabold">{j.title}</span>
                        <span className="block text-xs text-muted">
                          {levelInfo(j.level).title} · {j.completedLessons}/{j.totalLessons} lessons
                        </span>
                      </span>
                    </button>
                  </form>
                </li>
              ))}
            </ul>
          )}

          <Link
            href="/journeys"
            onClick={close}
            className="btn-3d mt-4 block rounded-xl bg-primary-strong py-2.5 text-center text-sm font-black tracking-wide text-white"
          >
            BROWSE JOURNEYS
          </Link>
        </>
      )}
    </StatPopover>
  );
}

function JourneyIcon({ slug, size }: { slug: string; size: number }) {
  const topic = journeyTopic(slug);
  if (topic) return <TechLogo topic={topic} size={size} />;
  return (
    <span className="leading-none" style={{ fontSize: size * 0.75 }} aria-hidden>
      {JOURNEY_ICONS[slug] ?? "📘"}
    </span>
  );
}
