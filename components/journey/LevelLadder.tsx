import { LearningLink as Link } from "@/components/ui/LearningLink";
import type { LevelView } from "@/lib/data";

/**
 * The journey's four skill levels (Beginner → Expert) with progress. Each level ends
 * with a final project; a level unlocks once the previous level's project is passed.
 */
export function LevelLadder({ levels }: { levels: LevelView[] }) {
  return (
    <section aria-label="Skill levels" className="qr-rise mt-[22px]" style={{ "--i": 1 } as React.CSSProperties}>
      <div className="mb-2.5 flex flex-wrap items-baseline justify-between gap-2 px-1">
        <h2 className="text-[13px] font-extrabold tracking-[0.08em] text-muted">SKILL LEVELS</h2>
        <p className="text-[12px] text-muted">
          {levels.reduce((total, level) => total + level.totalLessons, 0)} lessons across {levels.length} levels
        </p>
      </div>
      <ol className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        {levels.map((lv, i) => (
          <LevelCard key={lv.key} level={lv} index={i} />
        ))}
      </ol>
    </section>
  );
}

function LevelCard({ level, index }: { level: LevelView; index: number }) {
  const { status, comingSoon, project } = level;
  const pct = level.totalLessons ? (level.completedLessons / level.totalLessons) * 100 : 0;
  const tone =
    status === "completed"
      ? "border-success/60 bg-success-soft/40"
      : status === "current"
        ? "border-gem bg-card shadow-[0_4px_0_var(--color-gem-strong)]"
        : "border-dashed border-line bg-card opacity-75";
  const note =
    status === "completed"
      ? "Complete ✓"
      : comingSoon
        ? "Coming soon"
        : status === "current"
          ? `${level.completedLessons} completed · In progress`
          : "Locked";

  const projectDone = project?.status === "completed";
  const projectOpen = project && project.status !== "locked";

  return (
    <li className={`flex min-w-0 flex-col rounded-[16px] border-2 px-3 py-3 ${tone}`}>
      <div className="flex items-center gap-2">
        <span className="text-xl leading-none" aria-hidden>
          {status === "locked" && !comingSoon ? "🔒" : level.icon}
        </span>
        <div className="min-w-0">
          <p className="text-[10px] font-extrabold tracking-[0.08em] text-muted">LEVEL {index + 1}</p>
          <p className="truncate text-[15px] font-black leading-tight">{level.title}</p>
        </div>
      </div>
      {!comingSoon && <p className="mt-2 text-[13px] font-extrabold tabular-nums">{level.totalLessons} lessons in this level</p>}
      <p className="mt-1 text-[12px] font-bold text-muted">{note}</p>
      {!comingSoon && (
        <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-line">
          <i className={`block h-full rounded-full ${status === "completed" ? "bg-success" : "bg-gem"}`} style={{ width: `${pct}%` }} />
        </div>
      )}
      <div className="mt-auto pt-2.5">
        {project && projectOpen ? (
          <Link
            href={`/lesson/${project.slug}`}
            className={`block truncate rounded-[10px] px-2 py-1.5 text-[12px] font-extrabold ${
              projectDone ? "bg-success/15 text-success" : "bg-amber/20 text-amber-strong"
            }`}
            title={project.title}
          >
            <span aria-hidden>🏆</span> {projectDone ? "Project passed" : "Start final project"}
          </Link>
        ) : (
          <p className="truncate rounded-[10px] bg-sunken px-2 py-1.5 text-[12px] font-bold text-faint" title={project?.title}>
            🏆 {project ? project.title.replace(/^Final Project:\s*/, "") : "Final project"}
          </p>
        )}
      </div>
    </li>
  );
}
