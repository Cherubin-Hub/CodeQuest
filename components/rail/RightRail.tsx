import Link from "next/link";
import { Terminal } from "lucide-react";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { getActiveDays, getDailyMissions, getJourney, getLeaderboard, getProfile, type Journey } from "@/lib/data";
import {
  addDays,
  leagueForLevel,
  levelProgress,
  liveStreak,
  nextStreakMilestone,
  todayIn,
  weekdayOf,
} from "@/lib/game";
import type { DailyMission, LeaderboardRow, Profile } from "@/lib/types";
import { EnergyButton } from "./EnergyButton";
import { GemsButton } from "./GemsButton";
import { JourneyButton } from "./JourneyButton";
import { MissionRow } from "./MissionRow";
import { StreakButton, type WeekDay } from "./StreakButton";

export function Card({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <section className={`rounded-xl border border-line bg-card p-4 ${className}`}>{children}</section>;
}

function journeySummary(journey: Journey) {
  const course =
    journey.current?.course ?? journey.courses.findLast((c) => c.totalLessons > 0) ?? journey.courses[0];
  return {
    pathTitle: journey.path.title,
    step: course?.step ?? 1,
    totalSteps: journey.path.totalSteps,
    courseTitle: course?.title ?? "",
    percent: course?.totalLessons ? Math.round((course.completedLessons / course.totalLessons) * 100) : 0,
    started: journey.courses
      .filter((c) => c.completedLessons > 0)
      .map((c) => ({ slug: c.slug, title: c.title, step: c.step, completed: c.completedLessons, total: c.totalLessons })),
  };
}

export async function StatsBar({ profile: p }: { profile: Profile }) {
  const [days, journey] = await Promise.all([getActiveDays(), getJourney()]);
  const activeDays = new Set(days);
  const streak = liveStreak(p.streak_current, p.last_active_date, p.timezone);
  const today = todayIn(p.timezone);
  const sunday = addDays(today, -weekdayOf(today));
  const week: WeekDay[] = Array.from({ length: 7 }, (_, i) => {
    const date = addDays(sunday, i);
    return { date, letter: "SMTWTFS"[i], active: activeDays.has(date), isToday: date === today, isFuture: date > today };
  });

  return (
    <div className="flex items-center justify-between px-2 py-1 text-[0.95rem] font-extrabold">
      {journey ? (
        <JourneyButton {...journeySummary(journey)} />
      ) : (
        <span className="px-2 text-primary">
          <Terminal size={20} />
        </span>
      )}
      <StreakButton
        streak={streak}
        practicedToday={activeDays.has(today)}
        week={week}
        nextGoal={nextStreakMilestone(streak)}
      />
      <GemsButton gems={p.gems} />
      <EnergyButton boosts={p.energy} />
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
      <LeagueCard level={profile.level} me={me} />
      <DailyMissionsCard missions={missions} />
    </aside>
  );
}

export async function RightRail() {
  const [profile, board, missions] = await Promise.all([getProfile(), getLeaderboard(), getDailyMissions()]);
  return <RightRailView profile={profile} me={board.find((r) => r.is_me)} missions={missions} />;
}
