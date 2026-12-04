"use client";

import { useState } from "react";
import { FileText, Search, X } from "lucide-react";
import { openSearch } from "@/components/shell/CommandPalette";
import { Markdown } from "@/components/ui/Markdown";

export function HeaderButtons({ cheatSheet, chapterTitle }: { cheatSheet: string; chapterTitle: string }) {
  const [open, setOpen] = useState(false);
  const btn = "flex items-center gap-1.5 rounded-md bg-card-2 px-2.5 py-1.5 text-xs font-bold text-ink/90 hover:bg-line";

  return (
    <div className="flex shrink-0 gap-2">
      <button type="button" onClick={openSearch} className={btn}>
        <Search size={13} /> <span className="hidden sm:inline">Ctrl K</span>
      </button>
      <button type="button" onClick={() => setOpen(true)} className={btn} disabled={!cheatSheet}>
        <FileText size={13} /> <span className="hidden sm:inline">Cheat sheet</span>
      </button>

      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4" onClick={() => setOpen(false)}>
          <div
            className="animate-pop max-h-[80vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-line-2 bg-card p-6"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-label="Cheat sheet"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-muted">Cheat sheet</p>
                <h2 className="text-xl font-black">{chapterTitle}</h2>
              </div>
              <button type="button" onClick={() => setOpen(false)} className="rounded-lg p-2 hover:bg-card-2" aria-label="Close">
                <X size={18} />
              </button>
            </div>
            <Markdown className="mt-2">{cheatSheet}</Markdown>
          </div>
        </div>
      )}
    </div>
  );
}
