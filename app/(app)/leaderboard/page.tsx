import type { Metadata } from "next";
import { Avatar } from "@/components/ui/Avatar";
import { getLeaderboard, getProfile } from "@/lib/data";
import { leagueForLevel } from "@/lib/game";

export const metadata: Metadata = { title: "Leaderboard" };

const MEDALS = ["🥇", "🥈", "🥉"];

export default async function LeaderboardPage() {
  const [rows, profile] = await Promise.all([getLeaderboard(), getProfile()]);
  const league = leagueForLevel(profile.level);

  return (
    <div className="space-y-3">
      <header className="rounded-xl border border-line bg-card p-5">
        <p className="text-xs font-extrabold uppercase tracking-wider text-muted">This week</p>
        <h1 className="text-2xl font-black">Leaderboard</h1>
        <p className="mt-1 text-sm text-muted">
          Earn XP from lessons and missions to climb the ranks. Rankings reset every Monday (UTC). You&apos;re in the{" "}
          <span className="font-bold" style={{ color: league.color }}>
            {league.name} League
          </span>
          .
        </p>
      </header>

      <ol className="overflow-hidden rounded-xl border border-line bg-card">
        {rows.length === 0 && <li className="p-6 text-center text-sm text-muted">No one has earned XP this week yet. Be the first!</li>}
        {rows.map((r) => {
          const name = r.display_name || r.username;
          return (
            <li
              key={r.user_id}
              className={`flex items-center gap-3 border-b border-line px-4 py-3 last:border-b-0 ${r.is_me ? "bg-primary-soft/50" : ""}`}
            >
              <span className="w-7 text-center font-black text-muted">{MEDALS[r.rank - 1] ?? r.rank}</span>
              <Avatar name={name} seed={r.avatar_seed} />
              <span className="min-w-0 flex-1">
                <span className="block truncate font-bold">
                  {name} {r.is_me && <span className="text-xs text-primary">(you)</span>}
                </span>
                <span className="block text-xs text-muted">
                  @{r.username} · Level {r.level}
                </span>
              </span>
              <span className="font-extrabold">{r.weekly_xp} XP</span>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
