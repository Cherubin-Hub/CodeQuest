import type { Metadata } from "next";
import Link from "next/link";
import { CalendarCheck, ChevronLeft, ChevronRight, Flame, Trophy } from "lucide-react";
import { getActiveDays, getProfile } from "@/lib/data";
import { addDays, liveStreak, todayIn, weekdayOf } from "@/lib/game";

export const metadata: Metadata = { title: "Streak" };

const WEEKDAYS = ["S", "M", "T", "W", "T", "F", "S"];
const MONTH_RE = /^\d{4}-(0[1-9]|1[0-2])$/;

function shiftMonth(month: string, delta: number) {
  const [y, m] = month.split("-").map(Number);
  const d = new Date(Date.UTC(y, m - 1 + delta, 1));
  return d.toISOString().slice(0, 7);
}

function daysInMonth(month: string) {
  const [y, m] = month.split("-").map(Number);
  return new Date(Date.UTC(y, m, 0)).getUTCDate();
}

export default async function StreakPage({ searchParams }: PageProps<"/streak">) {
  const [profile, activeList, params] = await Promise.all([getProfile(), getActiveDays(), searchParams]);
  const active = new Set(activeList);
  const today = todayIn(profile.timezone);
  const thisMonth = today.slice(0, 7);
  const firstMonth = (activeList[0] ?? today).slice(0, 7);

  // Clamp the requested month between the first active month and this month.
  const requested = typeof params.month === "string" && MONTH_RE.test(params.month) ? params.month : thisMonth;
  const month = requested > thisMonth ? thisMonth : requested < firstMonth ? firstMonth : requested;
  const prev = month > firstMonth ? shiftMonth(month, -1) : null;
  const next = month < thisMonth ? shiftMonth(month, 1) : null;

  const first = `${month}-01`;
  const total = daysInMonth(month);
  const cells: (string | null)[] = [
    ...Array<null>(weekdayOf(first)).fill(null),
    ...Array.from({ length: total }, (_, i) => addDays(first, i)),
  ];
  const activeThisMonth = cells.filter((d) => d && active.has(d)).length;

  const streak = liveStreak(profile.streak_current, profile.last_active_date, profile.timezone);
  const practicedToday = active.has(today);
  const monthLabel = new Date(`${first}T00:00:00Z`).toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });

  return (
    <div className="space-y-3">
      <header className="flex items-center gap-4 rounded-xl border border-line bg-card p-5">
        <div className="flex-1">
          <h1 className="text-2xl font-black">
            {streak} day{streak === 1 ? "" : "s"} streak
          </h1>
          <p className="mt-1 text-sm text-muted">
            {streak === 0
              ? "Finish a lesson today to start a new streak."
              : practicedToday
                ? "You practiced today. Come back tomorrow to keep your streak!"
                : "You haven't practiced yet today. Finish a lesson to keep your streak!"}
          </p>
        </div>
        <Flame size={52} fill="currentColor" className={streak ? "text-streak" : "text-faint"} aria-hidden />
      </header>

      <section className="rounded-xl border border-line bg-card p-5" aria-label="Practice calendar">
        <div className="flex items-center justify-between">
          {prev ? (
            <Link href={`/streak?month=${prev}`} className="rounded-lg p-1.5 text-muted hover:bg-card-2 hover:text-ink" aria-label="Previous month">
              <ChevronLeft size={20} />
            </Link>
          ) : (
            <span className="p-1.5 text-line-2" aria-hidden>
              <ChevronLeft size={20} />
            </span>
          )}
          <h2 className="font-extrabold">{monthLabel}</h2>
          {next ? (
            <Link href={`/streak?month=${next}`} className="rounded-lg p-1.5 text-muted hover:bg-card-2 hover:text-ink" aria-label="Next month">
              <ChevronRight size={20} />
            </Link>
          ) : (
            <span className="p-1.5 text-line-2" aria-hidden>
              <ChevronRight size={20} />
            </span>
          )}
        </div>

        <div className="mt-4 grid grid-cols-7 gap-y-2 text-center">
          {WEEKDAYS.map((w, i) => (
            <span key={i} className="text-xs font-extrabold text-faint" aria-hidden>
              {w}
            </span>
          ))}
          {cells.map((d, i) => {
            if (!d) return <span key={`blank-${i}`} />;
            const isActive = active.has(d);
            const isToday = d === today;
            const isFuture = d > today;
            return (
              <span key={d} className="flex justify-center">
                <span
                  title={isActive ? `${d}: practiced` : d}
                  className={`flex h-9 w-9 items-center justify-center rounded-full text-sm font-bold ${
                    isActive
                      ? "bg-streak/90 text-white"
                      : isToday
                        ? "border-2 border-dashed border-streak/70 text-ink"
                        : isFuture
                          ? "text-faint/60"
                          : "text-muted"
                  }`}
                >
                  {Number(d.slice(8))}
                  {(isActive || isToday) && <span className="sr-only">{isActive ? " practiced" : " today"}</span>}
                </span>
              </span>
            );
          })}
        </div>

        <div className="mt-5 flex flex-wrap items-center gap-4 border-t border-line pt-4 text-xs text-muted">
          <span className="flex items-center gap-1.5">
            <span className="h-3 w-3 rounded-full bg-streak/90" aria-hidden /> Practiced
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-3 w-3 rounded-full border-2 border-dashed border-streak/70" aria-hidden /> Today
          </span>
        </div>
      </section>

      <section className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        <Stat icon={<Flame size={18} fill="currentColor" />} color="text-streak" value={streak} label="Current streak" />
        <Stat icon={<Trophy size={18} />} color="text-success" value={profile.streak_best} label="Best streak" />
        <Stat icon={<CalendarCheck size={18} />} color="text-primary" value={activeThisMonth} label="Days this month" />
        <Stat icon={<CalendarCheck size={18} />} color="text-gem" value={activeList.length} label="Total days" />
      </section>
    </div>
  );
}

function Stat({ icon, color, value, label }: { icon: React.ReactNode; color: string; value: number; label: string }) {
  return (
    <div className="rounded-xl border border-line bg-card p-3">
      <div className={`flex items-center gap-1.5 text-lg font-black tabular-nums ${color}`}>
        {icon}
        <span className="text-ink">{value}</span>
      </div>
      <p className="mt-0.5 text-xs font-bold text-muted">{label}</p>
    </div>
  );
}
