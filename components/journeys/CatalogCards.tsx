import { Check } from "lucide-react";
import { setJourney } from "@/app/actions";
import type { JourneySummary } from "@/lib/data";
import { TOPICS, type CatalogPath, type CatalogTopic } from "@/lib/catalog";
import { TechLogo } from "./TechLogo";
import { JourneySubmitButton } from "./JourneySubmitButton";

// Cards for the Journeys catalog. Hover animations come from .tech-card / .tech-tile in globals.css.

export const CARD = "rounded-xl border border-line bg-card shadow-[0_3px_0_0_rgb(0_0_0/0.35)]";

function SoonPill() {
  return (
    <span className="rounded-full bg-card-2 px-2 py-0.5 text-[0.65rem] font-extrabold uppercase tracking-wide text-muted">
      Soon
    </span>
  );
}

/** True once every lesson of the journey is completed. */
const isFinished = (s?: JourneySummary) => !!s && s.totalLessons > 0 && s.completedLessons >= s.totalLessons;

export function DoneBadge({ size = 16 }: { size?: number }) {
  return (
    <span
      className="flex shrink-0 items-center justify-center rounded bg-success text-white"
      style={{ width: size, height: size }}
      title="Completed"
    >
      <Check size={size - 4} strokeWidth={4} />
    </span>
  );
}

/** Wraps an available card in a form that switches the learner's journey. */
function JourneyForm({
  journey,
  className,
  style,
  children,
}: {
  journey: string;
  className: string;
  style?: React.CSSProperties;
  children: React.ReactNode;
}) {
  return (
    <form action={setJourney.bind(null, journey)} className="h-full">
      <JourneySubmitButton className={`${className} tech-card h-full w-full text-left`} style={style}>
        {children}
      </JourneySubmitButton>
    </form>
  );
}

const brand = (color: string) => ({ "--brand": color }) as React.CSSProperties;

export function PathCard({ path, summary, isCurrent }: { path: CatalogPath; summary?: JourneySummary; isCurrent: boolean }) {
  const live = path.available && path.journey && summary;
  const body = (
    <span className="flex gap-4">
      <span
        className="tech-tile solid grid h-14 w-14 shrink-0 place-items-center rounded-[16px] text-[30px] leading-none"
        style={brand(PATH_COLORS[path.slug] ?? "#3b82f6")}
        aria-hidden
      >
        <span className="path-emoji">{path.icon}</span>
      </span>
      <span className="min-w-0 flex-1">
        <span className="flex items-center gap-2 font-extrabold">
          {path.title}
          {isFinished(summary) && <DoneBadge />}
          {isCurrent && (
            <span className="rounded-full bg-primary-soft px-2 py-0.5 text-[0.65rem] font-extrabold uppercase text-primary">
              Current
            </span>
          )}
          {!path.available && <SoonPill />}
        </span>
        <span className="mt-0.5 block text-sm text-ink/80">{path.blurb}</span>
        {path.stack && path.stack.length > 0 && (
          <span className="tech-stack mt-2.5 flex flex-wrap gap-1.5" aria-label={`Covers ${path.stack.map((t) => TOPICS[t]?.title ?? t).join(", ")}`}>
            {path.stack
              .map((t) => TOPICS[t])
              .filter(Boolean)
              .map((t, i) => (
                <span key={t.slug} title={t.title} style={{ "--n": i } as React.CSSProperties}>
                  <TechLogo topic={t} size={26} />
                </span>
              ))}
          </span>
        )}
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
    <JourneyForm journey={path.journey!} className={`${CARD} block p-4`} style={brand(PATH_COLORS[path.slug] ?? "#3b82f6")}>
      {body}
    </JourneyForm>
  ) : (
    <div className={`${CARD} tech-card h-full p-4 opacity-80`} style={brand(PATH_COLORS[path.slug] ?? "#3b82f6")} aria-disabled>
      {body}
    </div>
  );
}

export function TopicCard({ topic, summary }: { topic: CatalogTopic; summary?: JourneySummary }) {
  const live = topic.available && topic.journey && summary;
  const subtitle = summary
    ? `${summary.completedLessons}/${summary.totalLessons} lessons`
    : topic.available
      ? "Available"
      : (topic.note ?? "Coming soon");

  const body = (
    <span className="flex items-center gap-3">
      <TechLogo topic={topic} size={44} />
      <span className="min-w-0 flex-1">
        <span className="block truncate text-sm font-extrabold">{topic.title}</span>
        <span className={`block truncate text-xs ${topic.available ? "text-primary" : "text-muted"}`}>{subtitle}</span>
      </span>
      {isFinished(summary) && <DoneBadge size={20} />}
    </span>
  );

  return live ? (
    <JourneyForm journey={topic.journey!} className={`${CARD} block p-3`} style={brand(topic.color)}>
      {body}
    </JourneyForm>
  ) : (
    <div className={`${CARD} tech-card p-3 opacity-75`} style={brand(topic.color)} aria-disabled>
      {body}
    </div>
  );
}

/** Tile colour for each learning path's emoji. */
const PATH_COLORS: Record<string, string> = {
  "software-engineer": "#2aa7dd",
  "frontend-developer": "#e34f26",
  "backend-developer": "#3c873a",
  "full-stack-developer": "#7c3aed",
  devops: "#326ce5",
  "data-analyst": "#217346",
  "data-scientist": "#00897b",
  "data-structures-algorithms": "#c2410c",
  "computer-networking": "#0f80cc",
  "mern-stack-developer": "#13aa52",
  "flutter-app-developer": "#02569b",
  "ios-app-developer": "#f05138",
  "unity-game-developer": "#5b4bd6",
  "godot-game-developer": "#478cbf",
  "roblox-game-developer": "#e2231a",
  "python-game-developer": "#306998",
};
