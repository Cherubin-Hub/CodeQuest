import Link from "next/link";
import { Terminal } from "lucide-react";
import { getActiveDays, getDailyMissions, getJourneySummaries, getLeaderboard, getProfile } from "@/lib/data";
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

export function Card({ children, className = "", style }: { children: React.ReactNode; className?: string; style?: React.CSSProperties }) {
  return (
    <section className={`rounded-[18px] border-2 border-line bg-card px-4 py-3.5 ${className}`} style={style}>
      {children}
    </section>
  );
}

/** `linkName` completes the "View" link for screen readers ("View streak"). */
function CardTitle({ children, href, linkName }: { children: React.ReactNode; href?: string; linkName?: string }) {
  return (
    <h2 className="mb-2.5 flex items-center justify-between text-sm font-black">
      <span className="flex items-center gap-1.5">{children}</span>
      {href && (
        <Link href={href} className="text-xs font-extrabold text-sky hover:underline">
          View{linkName && <span className="sr-only"> {linkName}</span>}
        </Link>
      )}
    </h2>
  );
}

async function weekFor(p: Profile) {
  const days = new Set(await getActiveDays());
  const today = todayIn(p.timezone);
  const sunday = addDays(today, -weekdayOf(today));
  const week: WeekDay[] = Array.from({ length: 7 }, (_, i) => {
    const date = addDays(sunday, i);
    return { date, letter: "SMTWTFS"[i], active: days.has(date), isToday: date === today, isFuture: date > today };
  });
  return { week, practicedToday: days.has(today) };
}

/** Journey switcher plus streak, gems and energy chips for the top bar. */
export async function StatsBar({ profile: p }: { profile: Profile }) {
  const [{ week, practicedToday }, journeys] = await Promise.all([weekFor(p), getJourneySummaries()]);
  const currentJourney = journeys.find((j) => j.slug === p.current_path) ?? journeys[0];
  const streak = liveStreak(p.streak_current, p.last_active_date, p.timezone);

  return (
    <div className="flex min-w-0 flex-1 items-center gap-2 text-[0.95rem]">
      {currentJourney ? (
        <JourneyButton
          current={currentJourney}
          // The current journey plus the 4 most recently practised others.
          others={journeys
            .filter((j) => j.slug !== currentJourney.slug && j.lastActiveAt)
            .sort((a, b) => b.lastActiveAt!.localeCompare(a.lastActiveAt!))
            .slice(0, 4)}
        />
      ) : (
        <span className="px-2 text-primary">
          <Terminal size={20} aria-label="Journey" />
        </span>
      )}
      <span className="flex-1" />
      <StreakButton streak={streak} practicedToday={practicedToday} week={week} nextGoal={nextStreakMilestone(streak)} />
      <GemsButton gems={p.gems} />
      <EnergyButton boosts={p.energy} />
    </div>
  );
}

export function LevelCard({ xp }: { xp: number }) {
  const lv = levelProgress(xp);
  const C = 150.8;
  return (
    <Card className="qr-rise" style={{ "--i": 3 } as React.CSSProperties}>
      <div className="flex items-center gap-3">
        <svg className="h-[58px] w-[58px] shrink-0" viewBox="0 0 58 58" aria-hidden>
          <circle cx="29" cy="29" r="24" fill="none" stroke="var(--color-locked)" strokeWidth="7" />
          <circle
            className="qr-ring-fg"
            cx="29"
            cy="29"
            r="24"
            fill="none"
            stroke="var(--color-gem)"
            strokeWidth="7"
            strokeLinecap="round"
            strokeDasharray={C}
            strokeDashoffset={C * (1 - lv.percent / 100)}
            transform="rotate(-90 29 29)"
          />
          <text x="29" y="34" textAnchor="middle" fontSize="15" fontWeight="900" fill="var(--color-ink)">
            {lv.level}
          </text>
        </svg>
        <div className="min-w-0">
          <p className="text-base font-black">{lv.title}</p>
          <p className="text-[13px] tabular-nums text-muted">
            Level {lv.level} · <span className="text-gem">{lv.toNext} XP to go</span>
          </p>
        </div>
      </div>
    </Card>
  );
}

export function DailyMissionsCard({ missions }: { missions: DailyMission[] }) {
  return (
    <Card className="qr-rise" style={{ "--i": 4 } as React.CSSProperties}>
      <CardTitle href="/missions" linkName="daily quests">Daily quests</CardTitle>
      <div className="space-y-3">
        {missions.map((m) => (
          <MissionRow key={m.id} mission={m} compact />
        ))}
        {missions.length === 0 && <p className="text-sm text-muted">No missions yet. Check back tomorrow.</p>}
      </div>
    </Card>
  );
}

export function StreakCard({ streak, week }: { streak: number; week: WeekDay[] }) {
  return (
    <Card className="qr-rise" style={{ "--i": 5 } as React.CSSProperties}>
      <CardTitle href="/streak" linkName="streak">
        {streak} day streak{" "}
        <span className="qr-flame" aria-hidden>
          🔥
        </span>
      </CardTitle>
      <ol className="mt-1 flex justify-between" aria-label="This week">
        {week.map((d) => (
          <li key={d.date} className="flex flex-col items-center gap-[5px] text-[11px] text-muted">
            <b
              aria-hidden
              className={`grid h-7 w-7 place-items-center rounded-full text-[13px] ${
                d.active ? "bg-gem text-gem-ink" : "bg-locked"
              } ${d.isToday ? "outline-3 outline-gem/40" : ""}`}
            >
              {d.active ? (d.isToday ? "🔥" : "✓") : ""}
            </b>
            <span aria-hidden>{d.letter}</span>
            <span className="sr-only">
              {d.date}
              {d.active ? ": practiced" : ""}
            </span>
          </li>
        ))}
      </ol>
    </Card>
  );
}

export function LeagueCard({ level, me }: { level: number; me?: LeaderboardRow }) {
  const league = leagueForLevel(level);
  return (
    <Card className="qr-rise" style={{ "--i": 6 } as React.CSSProperties}>
      <CardTitle href="/leaderboard" linkName="leaderboard">{league.name} league</CardTitle>
      <div className="flex items-center gap-3">
        <svg className="qr-float h-[58px] w-[52px] shrink-0" viewBox="0 0 52 58" aria-hidden>
          <path d="M26 2 48 10v18c0 14-9 23-22 28C13 51 4 42 4 28V10z" fill={league.color} />
          <path d="M26 8 42 14v14c0 10-6 17-16 21-10-4-16-11-16-21V14z" fill="#fff" opacity=".22" />
          <text x="26" y="36" textAnchor="middle" fontSize="18" fontWeight="900" fill="#1f1600">
            {me?.rank ?? "–"}
          </text>
        </svg>
        <div>
          <p className="font-black tabular-nums">Ranked #{me?.rank ?? "–"}</p>
          <p className="text-[13px] tabular-nums text-muted">{me?.weekly_xp ?? 0} XP this week</p>
        </div>
      </div>
    </Card>
  );
}

export async function RightRail() {
  const [profile, board, missions] = await Promise.all([getProfile(), getLeaderboard(), getDailyMissions()]);
  const { week } = await weekFor(profile);
  const streak = liveStreak(profile.streak_current, profile.last_active_date, profile.timezone);
  return (
    <>
      <LevelCard xp={profile.xp} />
      <DailyMissionsCard missions={missions} />
      <StreakCard streak={streak} week={week} />
      <LeagueCard level={profile.level} me={board.find((r) => r.is_me)} />
    </>
  );
}
