"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState, useTransition } from "react";
import { Search } from "lucide-react";
import { LessonTile } from "@/components/ui/LessonTile";
import { OpeningIndicator } from "@/components/ui/OpeningIndicator";
import { useDialogFocus } from "@/components/ui/useDialogFocus";
import type { LessonSummary } from "@/lib/types";

const OPEN_EVENT = "cq:open-search";

export function openSearch() {
  window.dispatchEvent(new Event(OPEN_EVENT));
}

type Entry = LessonSummary & { chapterTitle: string; courseTitle: string };

export function CommandPalette({ lessons }: { lessons: Entry[] }) {
  const [open, setOpen] = useState(false);
  const [pending, startTransition] = useTransition();
  const router = useRouter();

  const go = (lesson: Entry) => {
    if (lesson.status === "locked") return;
    setOpen(false);
    startTransition(() => router.push(`/lesson/${lesson.slug}`));
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((o) => !o);
      } else if (e.key === "Escape") {
        setOpen(false);
      }
    };
    const onOpen = () => setOpen(true);
    window.addEventListener("keydown", onKey);
    window.addEventListener(OPEN_EVENT, onOpen);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener(OPEN_EVENT, onOpen);
    };
  }, []);

  // Mounting the dialog fresh each time resets its query/selection.
  return (
    <>
      {open && <PaletteDialog lessons={lessons} onClose={() => setOpen(false)} onSelect={go} />}
      {pending && <OpeningIndicator label="Opening lesson…" />}
    </>
  );
}

function PaletteDialog({ lessons, onClose, onSelect }: { lessons: Entry[]; onClose: () => void; onSelect: (lesson: Entry) => void }) {
  const [query, setQuery] = useState("");
  const [index, setIndex] = useState(0);
  // Escape closes, Tab stays inside, focus returns to where it was.
  const dialog = useDialogFocus<HTMLDivElement>(onClose);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = q
      ? lessons.filter((l) => `${l.title} ${l.chapterTitle} ${l.courseTitle}`.toLowerCase().includes(q))
      : lessons;
    return list.slice(0, 12);
  }, [lessons, query]);

  const go = (l: Entry) => {
    if (l.status === "locked") return;
    onSelect(l);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center bg-black/60 px-4 pt-[12vh]" onClick={onClose}>
      <div
        ref={dialog}
        aria-modal="true"
        className="animate-pop w-full max-w-xl overflow-hidden rounded-2xl border border-line-2 bg-card shadow-2xl"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-label="Search lessons"
      >
        <div className="flex items-center gap-3 border-b border-line px-4">
          <Search size={18} className="text-muted" />
          <input
            autoFocus
            aria-label="Search lessons"
            autoComplete="off"
            spellCheck={false}
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setIndex(0);
            }}
            onKeyDown={(e) => {
              if (e.key === "ArrowDown") setIndex((i) => Math.min(i + 1, results.length - 1));
              if (e.key === "ArrowUp") setIndex((i) => Math.max(i - 1, 0));
              if (e.key === "Enter" && results[index]) go(results[index]);
            }}
            placeholder="Search lessons…"
            className="h-14 flex-1 bg-transparent text-ink outline-none placeholder:text-faint"
          />
          <kbd className="rounded border border-line-2 px-1.5 py-0.5 text-[0.65rem] text-muted">Esc</kbd>
        </div>
        <p className="sr-only" role="status">
          {results.length === 0 ? "No lessons match" : `${results.length} ${results.length === 1 ? "lesson" : "lessons"}`}
        </p>
        <ul className="max-h-[50vh] overflow-y-auto overscroll-contain p-2">
          {results.length === 0 && <li className="p-6 text-center text-sm text-muted">No lessons match “{query}”.</li>}
          {results.map((l, i) => (
            <li key={l.id}>
              <button
                type="button"
                onMouseEnter={() => setIndex(i)}
                onClick={() => go(l)}
                disabled={l.status === "locked"}
                className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left ${
                  i === index ? "bg-card-2" : ""
                } disabled:cursor-not-allowed disabled:opacity-50`}
              >
                <LessonTile status={l.status} kind={l.kind} size={26} />
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-bold">{l.title}</span>
                  <span className="block truncate text-xs text-muted">
                    {l.courseTitle} · {l.chapterTitle}
                  </span>
                </span>
                {l.status === "locked" && <span className="text-xs text-faint">Locked</span>}
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
