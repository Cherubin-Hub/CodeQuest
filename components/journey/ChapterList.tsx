"use client";

import { LearningLink as Link } from "@/components/ui/LearningLink";
import { useState } from "react";
import { ArrowRight, ChevronDown, ChevronRight } from "lucide-react";
import { LessonTile } from "@/components/ui/LessonTile";
import { ProgressBar } from "@/components/ui/ProgressBar";
import type { ChapterView } from "@/lib/types";

export function ChapterList({ chapters, openChapterId }: { chapters: ChapterView[]; openChapterId?: string }) {
  const [open, setOpen] = useState<Set<string>>(() => new Set(openChapterId ? [openChapterId] : []));
  const toggle = (id: string) =>
    setOpen((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  return (
    <div className="space-y-3">
      {chapters.map((ch) => (
        <Chapter key={ch.id} chapter={ch} expanded={open.has(ch.id)} onToggle={() => toggle(ch.id)} />
      ))}
    </div>
  );
}

function Chapter({ chapter, expanded, onToggle }: { chapter: ChapterView; expanded: boolean; onToggle: () => void }) {
  const total = chapter.lessons.length;
  const pct = total ? Math.round((chapter.completed / total) * 100) : 0;
  const isDone = total > 0 && chapter.completed === total;
  const isActive = chapter.lessons.some((l) => l.status === "current");

  const border = isDone ? "border-success/45" : isActive ? "border-primary/40" : "border-line";
  const bg = isActive ? "bg-card-2" : "bg-card";

  return (
    <section className={`overflow-hidden rounded-xl border ${border} ${bg}`}>
      <button type="button" onClick={onToggle} className="block w-full px-4 pb-3 pt-3 text-left" aria-expanded={expanded}>
        <div className="flex items-center gap-2">
          <span className="text-[0.7rem] font-extrabold uppercase tracking-wider text-muted">Chapter {chapter.position}</span>
          {isDone && (
            <span className="rounded bg-success-soft px-1.5 py-0.5 text-[0.6rem] font-extrabold uppercase tracking-wide text-success">
              Completed
            </span>
          )}
        </div>
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-lg font-extrabold">{chapter.title}</h2>
          <span className="flex items-center gap-1 text-xs text-ink/80">
            {chapter.completed}/{total} · {pct}%
            {expanded ? <ChevronDown size={15} className="text-muted" /> : <ChevronRight size={15} className="text-muted" />}
          </span>
        </div>
        <ProgressBar value={pct} color={isDone ? "var(--color-success)" : "var(--color-primary)"} height={4} className="mt-2" />
      </button>

      {expanded && (
        <ul className="border-t border-line">
          {chapter.lessons.map((l) => {
            const locked = l.status === "locked";
            const current = l.status === "current";
            const content = (
              <>
                <LessonTile status={l.status} kind={l.kind} />
                <span className="min-w-0 flex-1">
                  <span className={`block font-semibold ${locked ? "text-faint" : "text-ink"}`}>{l.title}</span>
                  <span
                    className={`mt-0.5 inline-block rounded px-1.5 py-[1px] text-[0.62rem] font-bold ${
                      l.kind === "mastery" ? "bg-amber/25 text-[#e0a526]" : "bg-line text-ink/75"
                    } ${locked ? "opacity-50" : ""}`}
                  >
                    {l.kind === "mastery" ? "Mastery Challenge" : "Theory + Practice"}
                  </span>
                </span>
                {current && <ArrowRight size={16} className="text-ink/80" />}
              </>
            );
            const cls = `flex items-center gap-3 border-b border-line/70 px-4 py-3 last:border-b-0 ${
              current ? "bg-card-2" : ""
            }`;
            return (
              <li key={l.id}>
                {locked ? (
                  <div className={`${cls} cursor-not-allowed`} title="Finish the previous lesson to unlock">
                    {content}
                  </div>
                ) : (
                  <Link href={`/lesson/${l.slug}`} className={`${cls} hover:bg-card-2`}>
                    {content}
                  </Link>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
