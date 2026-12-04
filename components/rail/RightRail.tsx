import Link from "next/link";
import { Gem, Zap, Flame, Terminal, Lock } from "lucide-react";
import { Mascot } from "@/components/brand/Mascot";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { getDailyMissions, getLeaderboard, getProfile } from "@/lib/data";
import { leagueForLevel, levelProgress, liveStreak } from "@/lib/game";
import type { DailyMission, LeaderboardRow, Profile } from "@/lib/types";
import { MissionRow } from "./MissionRow";

export function Card({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <section className={`rounded-xl border border-line bg-card p-4 ${className}`}>{children}</section>;
}

export function StatsBar({ profile: p }: { profile: Profile }) {
  const streak = liveStreak(p.streak_current, p.last_active_date, p.timezone);
  return (
    <div className="flex items-center justify-between px-2 py-1 text-[0.95rem] font-extrabold">
      <span className="text-primary" title="JavaScript">
        <Terminal size={20} />
      </span>
      <span className={`flex items-center gap-1 ${streak ? "text-streak" : "text-faint"}`} title="Day streak">
        {streak} <Flame size={17} fill="currentColor" />
      </span>
      <span className="flex items-center gap-1 text-gem" title="Gems">
        {p.gems} <Gem size={16} fill="currentColor" />
      </span>
      <span className={`flex items-center gap-1 ${p.energy ? "text-primary" : "text-faint"}`} title="XP boosts">
        {p.energy} <Zap size={16} fill="currentColor" />
      </span>
    </div>
  );
}

export function LevelCard({ xp }: { xp: number }) {
  const lv = levelProgress(xp);
  return (
    <Card>
      <div className="flex items-center gap-3">
        <span className="h-2 w-2 rounded-full bg-muted" />
        <span className="font-extrabold">Level {lv.level}</span>
        <ProgressBar value={lv.percent} color="#d4d4d8" height={5} className="flex-1" />
      </div>
      <div className="mt-1 flex gap-3 pl-5 text-sm text-muted">
        <span className="min-w-[42px]">{lv.title}</span>
        <span>{lv.toNext} XP to go</span>
      </div>
    </Card>
  );
}

export function QuizCard() {
  return (
    <Card className="relative overflow-hidden">
      <div className="flex items-start justify-between">
        <h3 className="font-extrabold">History quiz</h3>
        <span className="flex items-center gap-1 text-sm text-faint">
          <Lock size={13} /> Soon
        </span>
      </div>
      <p className="mt-2 pr-10 text-sm text-ink/85">
        Answer quick questions about the lessons you&apos;ve finished and earn bonus XP.
      </p>
      <div className="pointer-events-none absolute -bottom-6 -right-3 h-20 w-14 rotate-12 rounded-md border border-line-2 bg-card-2/60" />
    </Card>
  );
}

export function PlusCard() {
  return (
    <Card>
      <div className="flex gap-2">
        <div className="flex-1">
          <h3 className="font-extrabold">Get more</h3>
          <p className="mt-1 text-sm text-ink/85">Unlock unlimited boosts, more paths and offline mode.</p>
        </div>
        <Mascot size={58} className="-mt-1 shrink-0" />
      </div>
      <Link
        href="/store"
        className="btn-3d mt-4 block rounded-xl bg-amber py-2.5 text-center text-sm font-black tracking-wide text-white"
      >
        GO PLUS
      </Link>
    </Card>
  );
}

export function LeagueCard({ level, me }: { level: number; me?: LeaderboardRow }) {
  const league = leagueForLevel(level);
  return (
    <Card>
      <div className="flex items-center justify-between">
        <h3 className="font-extrabold">{league.name} League</h3>
        <Link href="/leaderboard" className="text-sm font-bold text-primary hover:underline">
          View
        </Link>
      </div>
      <div className="mt-3 flex items-center gap-4">
        <svg width="46" height="52" viewBox="0 0 46 52" aria-hidden>
          <path d="M23 2 43 9v16c0 13-9 21-20 25C12 46 3 38 3 25V9Z" fill={league.color} />
          <path d="M23 2 43 9v16c0 13-9 21-20 25Z" fill="#000" opacity="0.15" />
          <path d="M26 12 15 29h8l-3 12 11-17h-8Z" fill="#fff" />
        </svg>
        <div>
          <p className="font-extrabold">
            Ranked <span className="text-success">#{me?.rank ?? "–"}</span>
          </p>
          <p className="text-sm">{me?.weekly_xp ?? 0} XP earned this week</p>
        </div>
      </div>
    </Card>
  );
}

export function DailyMissionsCard({ missions }: { missions: DailyMission[] }) {
  return (
    <Card>
      <div className="flex items-center justify-between">
        <h3 className="font-extrabold">Daily Missions</h3>
        <Link href="/missions" className="text-sm font-bold text-primary hover:underline">
          View
        </Link>
      </div>
      <div className="mt-3 space-y-4">
        {missions.map((m) => (
          <MissionRow key={m.id} mission={m} compact />
        ))}
        {missions.length === 0 && <p className="text-sm text-muted">No missions yet — run the seed script.</p>}
      </div>
    </Card>
  );
}

export function RightRailView({
  profile,
  me,
  missions,
}: {
  profile: Profile;
  me?: LeaderboardRow;
  missions: DailyMission[];
}) {
  return (
    <aside className="hidden w-[290px] shrink-0 space-y-3 lg:block">
      <StatsBar profile={profile} />
      <LevelCard xp={profile.xp} />
      <QuizCard />
      <PlusCard />
      <LeagueCard level={profile.level} me={me} />
      <DailyMissionsCard missions={missions} />
    </aside>
  );
}

export async function RightRail() {
  const [profile, board, missions] = await Promise.all([getProfile(), getLeaderboard(), getDailyMissions()]);
  return <RightRailView profile={profile} me={board.find((r) => r.is_me)} missions={missions} />;
}
