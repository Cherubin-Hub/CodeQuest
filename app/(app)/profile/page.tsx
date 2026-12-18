import type { Metadata } from "next";
import Link from "next/link";
import { LearningLink } from "@/components/ui/LearningLink";
import { Flame, Gem, Sparkles, Trophy } from "lucide-react";
import { signOut } from "@/app/actions";
import { Avatar } from "@/components/ui/Avatar";
import { LessonTile } from "@/components/ui/LessonTile";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { ProfileForm } from "@/components/profile/ProfileForm";
import { ModeSwitch } from "@/components/theme/ThemePicker";
import { QuizSetting } from "@/components/profile/QuizSetting";
import { getCompletedLessons, getProfile } from "@/lib/data";
import { levelProgress, liveStreak } from "@/lib/game";

export const metadata: Metadata = { title: "Profile" };

export default async function ProfilePage() {
  const [p, recent] = await Promise.all([getProfile(), getCompletedLessons(8)]);
  const lv = levelProgress(p.xp);
  const name = p.display_name || p.username;

  return (
    <div className="space-y-3">
      <section className="rounded-xl border border-line bg-card p-5">
        <div className="flex items-center gap-4">
          <Avatar name={name} seed={p.avatar_seed} size={64} />
          <div className="min-w-0">
            <h1 className="truncate text-2xl font-black">{name}</h1>
            <p className="text-sm text-muted">@{p.username}</p>
          </div>
        </div>
        <div className="mt-4">
          <div className="flex justify-between text-sm font-bold">
            <span>
              Level {lv.level} · {lv.title}
            </span>
            <span className="tabular-nums text-muted">{lv.toNext} XP to go</span>
          </div>
          <ProgressBar value={lv.percent} height={8} className="mt-1.5" label={`Progress to level ${lv.level + 1}`} />
        </div>
        <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
          <Stat icon={<Sparkles size={18} />} color="text-primary" value={p.xp} label="Total XP" />
          <Stat icon={<Gem size={18} fill="currentColor" />} color="text-gem" value={p.gems} label="Gems" />
          <Stat
            icon={<Flame size={18} fill="currentColor" />}
            color="text-streak"
            value={liveStreak(p.streak_current, p.last_active_date, p.timezone)}
            label="Day streak"
          />
          <Stat icon={<Trophy size={18} />} color="text-success" value={p.streak_best} label="Best streak" />
        </div>
      </section>

      <section className="rounded-xl border border-line bg-card p-5">
        <h2 className="font-extrabold">Recently completed</h2>
        <ul className="mt-3 space-y-2">
          {recent.length === 0 && (
            <li className="text-sm text-muted">
              Nothing yet —{" "}
              <Link href="/" className="font-bold text-primary">
                start your first lesson
              </Link>
              .
            </li>
          )}
          {recent.map((r) =>
            r.lessons ? (
              <li key={r.lessons.slug}>
                <LearningLink href={`/lesson/${r.lessons.slug}`} className="flex items-center gap-3 rounded-lg p-1.5 hover:bg-card-2">
                  <LessonTile status="completed" kind={r.lessons.kind} size={26} />
                  <span className="min-w-0 flex-1 font-semibold">{r.lessons.title}</span>
                  <span className="shrink-0 text-xs font-bold tabular-nums text-primary">+{r.xp_earned} XP</span>
                </LearningLink>
              </li>
            ) : null,
          )}
        </ul>
      </section>

      <section className="rounded-xl border border-line bg-card p-5">
        <h2 className="font-extrabold">Appearance</h2>
        <p className="text-sm text-muted">Saved on this device.</p>
        <p className="mb-2 mt-4 text-[0.7rem] font-extrabold uppercase tracking-wider text-muted">Color mode</p>
        <ModeSwitch className="max-w-sm" />
        <p className="mb-2 mt-5 text-[0.7rem] font-extrabold uppercase tracking-wider text-muted">Lessons</p>
        <QuizSetting />
        {/* Journey map themes are hidden for now: the quest road is the only map. */}
      </section>

      <section className="rounded-xl border border-line bg-card p-5">
        <h2 className="font-extrabold">Settings</h2>
        <ProfileForm displayName={name} avatarSeed={p.avatar_seed} dailyGoal={p.daily_goal} />
      </section>

      <form action={signOut}>
        <button type="submit" className="w-full rounded-xl border border-line py-3 font-bold text-muted hover:bg-card hover:text-ink">
          Log out
        </button>
      </form>
    </div>
  );
}

function Stat({ icon, color, value, label }: { icon: React.ReactNode; color: string; value: number; label: string }) {
  return (
    <div className="rounded-xl border border-line bg-sunken p-3">
      <p className={`flex items-center gap-1.5 text-lg font-black tabular-nums ${color}`}>
        {icon}
        {value}
      </p>
      <p className="text-xs text-muted">{label}</p>
    </div>
  );
}
