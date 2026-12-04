"use client";

import Link from "next/link";
import { Infinity as InfinityIcon, Zap } from "lucide-react";
import { StatPopover } from "./StatPopover";

/**
 * Energy stat in the top bar. Energy is unlimited for the launch, so there is
 * nothing to refill; the popover also shows the learner's XP boosts
 * (stored in profiles.energy), which double the next lesson's XP.
 */
export function EnergyButton({ boosts }: { boosts: number }) {
  return (
    <StatPopover
      label="Energy: unlimited"
      triggerClassName="text-primary"
      panelClassName="w-[300px] p-4 text-center"
      trigger={
        <>
          <InfinityIcon size={18} strokeWidth={3} />
          <Zap size={16} fill="currentColor" />
        </>
      }
    >
      {(close) => (
        <>
          <h3 className="text-lg font-black">Energy</h3>
          <div className="mt-2 flex justify-center gap-1.5 text-primary" aria-hidden>
            {[0, 1, 2, 3, 4].map((i) => (
              <Zap key={i} size={16} fill="currentColor" />
            ))}
          </div>
          <p className="mt-3 font-extrabold">Unlimited energy</p>
          <p className="mt-1 text-sm text-muted">Learn as much as you like — energy never runs out during launch.</p>

          <div className="mt-4 flex items-center gap-3 rounded-xl border border-primary/50 bg-primary-soft/60 px-4 py-3 text-left">
            <InfinityIcon size={22} strokeWidth={3} className="shrink-0 text-primary" />
            <span className="flex-1 whitespace-nowrap text-sm font-black tracking-wide">UNLIMITED ENERGY</span>
            <span className="rounded-full bg-success-soft px-2 py-0.5 text-[0.65rem] font-extrabold uppercase text-success">
              Active
            </span>
          </div>

          <div className="mt-3 rounded-xl border border-line px-4 py-3 text-left text-sm">
            {boosts > 0 ? (
              <p>
                <span className="font-extrabold text-primary">
                  {boosts} XP boost{boosts === 1 ? "" : "s"} ready
                </span>{" "}
                — your next lesson earns double XP.
              </p>
            ) : (
              <p className="text-muted">
                Claim all{" "}
                <Link href="/missions" onClick={close} className="font-bold text-primary hover:underline">
                  daily missions
                </Link>{" "}
                to earn an XP boost that doubles your next lesson&apos;s XP.
              </p>
            )}
          </div>
        </>
      )}
    </StatPopover>
  );
}
