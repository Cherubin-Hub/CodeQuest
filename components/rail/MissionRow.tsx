"use client";

import { useState, useTransition } from "react";
import { Check, Gift } from "lucide-react";
import { claimMission } from "@/app/actions";
import { ProgressBar } from "@/components/ui/ProgressBar";
import type { DailyMission } from "@/lib/types";

export function MissionRow({ mission, compact = false }: { mission: DailyMission; compact?: boolean }) {
  const [pending, start] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const progress = Math.min(mission.progress, mission.target);
  const done = progress >= mission.target;

  const claim = () =>
    start(async () => {
      try {
        const res = await claimMission(mission.id);
        setError(res.error ?? null);
      } catch {
        setError("Couldn't reach the server. Try again.");
      }
    });

  return (
    <div className={mission.claimed ? "opacity-60" : ""}>
      <p className={`font-semibold ${compact ? "text-sm" : ""} ${done ? "text-ink" : "text-muted"}`}>{mission.title}</p>
      <div className="mt-1.5 flex items-center gap-2">
        <div className="flex-1">
          <ProgressBar value={(progress / mission.target) * 100} color="var(--color-success)" height={compact ? 8 : 10} label={mission.title} />
          <p className="mt-0.5 text-right text-xs tabular-nums text-muted">
            {progress}/{mission.target}
          </p>
        </div>
        {mission.claimed ? (
          <span className="grid h-8 w-8 place-items-center rounded-full bg-success-soft text-success" title="Claimed">
            <Check size={16} aria-label="Claimed" />
          </span>
        ) : (
          <button
            type="button"
            onClick={claim}
            disabled={!done || pending}
            title={done ? `Claim ${mission.xp_reward} XP + ${mission.gem_reward} gems` : `Reward: ${mission.xp_reward} XP`}
            aria-label={done ? `Claim ${mission.xp_reward} XP and ${mission.gem_reward} gems` : `Not finished yet. Reward: ${mission.xp_reward} XP`}
            aria-busy={pending}
            className={`grid h-8 w-8 place-items-center rounded-full border ${
              done ? "btn-3d border-gem bg-gem text-black" : "border-line-2 bg-card-2 text-faint"
            } disabled:cursor-default`}
          >
            <Gift size={15} />
          </button>
        )}
      </div>
      {!compact && (
        <p className="mt-1 text-xs tabular-nums text-muted">
          Reward: {mission.xp_reward} XP · {mission.gem_reward} gems
        </p>
      )}
      {error && (
        <p role="alert" className="mt-1 text-xs text-red-300">
          {error}
        </p>
      )}
    </div>
  );
}
