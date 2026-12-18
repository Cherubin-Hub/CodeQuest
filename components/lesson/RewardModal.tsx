"use client";

import Link from "next/link";
import { LearningLink } from "@/components/ui/LearningLink";
import { Flame, Gem, Sparkles, Zap } from "lucide-react";
import { Mascot } from "@/components/brand/Mascot";
import { useDialogFocus } from "@/components/ui/useDialogFocus";
import { levelTitle } from "@/lib/game";
import { LEVELS, levelInfo } from "@/lib/levels";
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
  const finished = !reward.already_completed && reward.level_completed ? levelInfo(reward.level_completed) : null;
  const nextLevel = finished ? LEVELS[LEVELS.findIndex((l) => l.key === finished.key) + 1] : undefined;
  // Escape = "Keep practising"; Tab stays inside; focus goes back to Submit afterwards.
  const dialog = useDialogFocus<HTMLDivElement>(onClose);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
      <div
        ref={dialog}
        className="animate-pop max-h-[90dvh] w-full max-w-sm overflow-y-auto overscroll-contain rounded-2xl border border-line-2 bg-card p-6 text-center"
        role="dialog"
        aria-modal="true"
        aria-labelledby="reward-title"
      >
        <Mascot size={88} className="mx-auto" />
        <h2 id="reward-title" className="mt-3 text-2xl font-black">
          {repeat ? "Nice practice!" : finished ? `${finished.title} level complete! 🏆` : "Lesson complete!"}
        </h2>
        <p className="mt-1 text-sm text-muted">
          {repeat
            ? "You already earned the rewards for this one."
            : finished
              ? "You built a whole project from scratch and passed every requirement."
              : "Every line of code makes you stronger."}
        </p>
        {finished && (
          <div className="mt-4 rounded-xl border border-amber/60 bg-amber/10 p-3">
            <p className="text-xs font-extrabold uppercase tracking-wider text-[#e0a526]">
              {finished.icon} {finished.title} · passed
            </p>
            <p className="text-sm font-bold">
              {nextLevel ? `${nextLevel.icon} ${nextLevel.title} level unlocked` : "You've mastered every level of this journey!"}
            </p>
          </div>
        )}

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
            <LearningLink href={`/lesson/${nextSlug}`} className="btn-3d rounded-xl bg-primary-strong py-3 font-extrabold text-white">
              {finished ? "Start the next level" : "Next lesson"}
            </LearningLink>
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
      <div className={`flex items-center justify-center gap-1 text-lg font-black tabular-nums ${color}`}>
        {icon}
        {value}
      </div>
      <p className="text-xs text-muted">{label}</p>
    </div>
  );
}
