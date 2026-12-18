import type { Metadata } from "next";
import { Zap } from "lucide-react";
import { MissionRow } from "@/components/rail/MissionRow";
import { getDailyMissions, getProfile } from "@/lib/data";

export const metadata: Metadata = { title: "Missions" };

export default async function MissionsPage() {
  const [missions, profile] = await Promise.all([getDailyMissions(), getProfile()]);
  const claimed = missions.filter((m) => m.claimed).length;

  return (
    <div className="space-y-3">
      <header className="rounded-xl border border-line bg-card p-5">
        <p className="text-xs font-extrabold uppercase tracking-wider text-muted">Resets at midnight ({profile.timezone})</p>
        <h1 className="text-2xl font-black">Daily Missions</h1>
        <p className="mt-1 text-sm text-muted">
          Finish missions and tap the gift to claim XP and gems. Claim <b>all {missions.length}</b> in one day to earn an{" "}
          <span className="font-bold text-primary">
            XP boost <span aria-hidden>⚡</span>
          </span> that doubles the XP of your next lesson.
        </p>
        <p className="mt-3 flex items-center gap-2 text-sm font-bold tabular-nums">
          <Zap size={16} className="text-primary" fill="currentColor" /> You have {profile.energy} boost
          {profile.energy === 1 ? "" : "s"} · {claimed}/{missions.length} claimed today
        </p>
      </header>
      <section className="space-y-5 rounded-xl border border-line bg-card p-5">
        {missions.map((m) => (
          <MissionRow key={m.id} mission={m} />
        ))}
        {missions.length === 0 && <p className="text-sm text-muted">No missions today yet. Check back after midnight.</p>}
      </section>
    </div>
  );
}
