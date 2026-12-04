"use client";

import Link from "next/link";
import { Flame, Gem, Sparkles, Zap } from "lucide-react";
import { Mascot } from "@/components/brand/Mascot";
import { levelTitle } from "@/lib/game";
import type { CompleteLessonResult } from "@/lib/types";

export function RewardModal({
  reward,
  nextSlug,
  onClose,
}: {
  reward: CompleteLessonResult;
  nextSlug: string | null;
  onClose: () => void;
}) {
  const repeat = reward.already_completed;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
      <div className="animate-pop w-full max-w-sm rounded-2xl border border-line-2 bg-card p-6 text-center" role="dialog" aria-label="Lesson complete">
        <Mascot size={88} className="mx-auto" />
        <h2 className="mt-3 text-2xl font-black">{repeat ? "Nice practice!" : "Lesson complete!"}</h2>
        <p className="mt-1 text-sm text-muted">
          {repeat ? "You already earned the rewards for this one." : "Every line of code makes you stronger."}
        </p>

        {!reward.already_completed && (
          <>
            <div className="mt-5 grid grid-cols-3 gap-2">
              <Stat icon={<Sparkles size={18} />} value={`+${reward.xp_earned}`} label="XP" color="text-primary" />
              <Stat icon={<Gem size={18} fill="currentColor" />} value={`+${reward.gems_earned}`} label="Gems" color="text-gem" />
              <Stat icon={<Flame size={18} fill="currentColor" />} value={String(reward.streak)} label="Streak" color="text-streak" />
            </div>
            {reward.boosted && (
              <p className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-primary">
                <Zap size={13} fill="currentColor" /> XP boost used — double XP!
              </p>
            )}
            {reward.leveled_up && (
              <div className="mt-4 rounded-xl border border-gem/50 bg-gem/10 p-3">
                <p className="text-xs font-extrabold uppercase tracking-wider text-gem">Level up!</p>
                <p className="text-lg font-black">
                  Level {reward.level} · {levelTitle(reward.level)}
                </p>
              </div>
            )}
          </>
        )}

        <div className="mt-6 flex flex-col gap-2">
          {nextSlug && (
            <Link href={`/lesson/${nextSlug}`} className="btn-3d rounded-xl bg-primary-strong py-3 font-extrabold text-white">
              Next lesson
            </Link>
          )}
          <Link href="/" className="rounded-xl border border-line py-3 font-bold text-ink hover:bg-card-2">
            Back to journey
          </Link>
          <button type="button" onClick={onClose} className="text-sm font-bold text-muted hover:text-ink">
            Keep practising
          </button>
        </div>
      </div>
    </div>
  );
}

function Stat({ icon, value, label, color }: { icon: React.ReactNode; value: string; label: string; color: string }) {
  return (
    <div className="rounded-xl border border-line bg-sunken py-3">
      <div className={`flex items-center justify-center gap-1 text-lg font-black ${color}`}>
        {icon}
        {value}
      </div>
      <p className="text-xs text-muted">{label}</p>
    </div>
  );
}
