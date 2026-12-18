"use client";

import { Gem } from "lucide-react";
import { StatPopover } from "./StatPopover";

/** Gem balance in the top bar; the popover shows the balance (no store yet). */
export function GemsButton({ gems }: { gems: number }) {
  return (
    <StatPopover
      label={`Gems: ${gems}`}
      triggerClassName="text-gem"
      panelClassName="w-[270px] p-4"
      trigger={
        <>
          {gems} <Gem size={16} fill="currentColor" />
        </>
      }
    >
      {() => (
        <div className="flex items-center gap-4">
          <div className="relative h-16 w-16 shrink-0 text-gem" aria-hidden>
            <Gem size={40} fill="currentColor" className="absolute bottom-0 left-3" />
            <Gem size={22} fill="currentColor" className="absolute left-0 top-1 opacity-90" />
            <Gem size={18} fill="currentColor" className="absolute right-0 top-0 opacity-80" />
          </div>
          <div className="min-w-0">
            <h2 className="text-lg font-black">Gems</h2>
            <p className="text-sm tabular-nums text-ink/90">
              You have <span className="font-extrabold text-gem">{gems}</span> gem{gems === 1 ? "" : "s"}
            </p>
            <p className="mt-1 text-xs text-muted">Earn gems by finishing lessons and daily missions.</p>
          </div>
        </div>
      )}
    </StatPopover>
  );
}
