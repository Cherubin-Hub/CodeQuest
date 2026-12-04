"use client";

import { Search } from "lucide-react";
import { openSearch } from "@/components/shell/CommandPalette";

export function SearchButton() {
  return (
    <button
      type="button"
      onClick={openSearch}
      className="flex min-w-0 flex-1 items-center gap-2 rounded-xl border border-line bg-card px-3 py-2 text-sm text-muted hover:border-line-2 sm:max-w-xs"
    >
      <Search size={16} className="shrink-0" />
      <span className="truncate">Search lessons…</span>
      <kbd className="ml-auto rounded border border-line-2 bg-card-2 px-1.5 py-0.5 text-[0.65rem] font-bold">Ctrl K</kbd>
    </button>
  );
}
