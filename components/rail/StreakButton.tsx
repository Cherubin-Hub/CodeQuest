"use client";

import Link from "next/link";
import { Check, Flame, Target } from "lucide-react";
import { StatPopover } from "./StatPopover";

export type WeekDay = { date: string; letter: string; active: boolean; isToday: boolean; isFuture: boolean };

/** Streak stat in the top bar: this week's activity and the next streak goal. */
export function StreakButton({
  streak,
  practicedToday,
  week,
  nextGoal,
}: {
  streak: number;
  practicedToday: boolean;
  week: WeekDay[];
  nextGoal: number;
}) {
  const message =
    streak === 0
      ? "Finish a lesson today to start a streak!"
      : practicedToday
        ? "Nice work! Come back tomorrow to keep your streak."
        : "Finish a lesson today to keep your streak alive!";
  const toGo = nextGoal - streak;

  return (
    <StatPopover
      label={`Day streak: ${streak}`}
      triggerClassName={streak ? "text-streak" : "text-faint"}
      panelClassName="w-[320px] overflow-hidden"
      trigger={
        <>
          {streak} <Flame size={17} fill="currentColor" />
        </>
      }
    >
      {(close) => (
        <>
          <div className="bg-amber px-4 pb-4 pt-4 text-white">
            <div className="flex items-start gap-3">
              <div className="flex-1">
                <h2 className="text-lg font-black">
                  {streak} day{streak === 1 ? "" : "s"} streak
                </h2>
                <p className="mt-0.5 text-sm text-white/90">{message}</p>
              </div>
              <Flame size={40} fill="#f97316" className="shrink-0 text-[#f97316] drop-shadow" aria-hidden />
            </div>

            <ol className="mt-4 grid grid-cols-7 gap-1 rounded-xl bg-black/25 px-2 py-2.5" aria-label="This week">
              {week.map((d) => (
                <li key={d.date} className="flex flex-col items-center gap-1.5">
                  <span className={`text-xs font-extrabold ${d.active ? "text-[#fdba74]" : "text-white/45"}`}>
                    {d.letter}
                  </span>
                  <span
                    title={d.date}
                    className={`flex h-8 w-8 items-center justify-center rounded-full ${
                      d.active
                        ? "bg-streak text-white"
                        : d.isToday
                          ? "border-2 border-dashed border-white/60 bg-white/10"
                          : d.isFuture
                            ? "bg-white/10"
                            : "bg-white/20"
                    }`}
                  >
                    {d.active && <Check size={16} strokeWidth={3.5} />}
                    <span className="sr-only">
                      {d.date}
                      {d.active ? ": practiced" : d.isToday ? ": today" : ""}
                    </span>
                  </span>
                </li>
              ))}
            </ol>
          </div>

          <div className="p-4">
            <div className="rounded-xl border border-line p-4">
              <div className="flex gap-3">
                <Target size={36} className="shrink-0 text-muted" aria-hidden />
                <div className="min-w-0">
                  <p className="font-extrabold">Next goal: {nextGoal}-day streak</p>
                  <p className="mt-0.5 text-sm text-ink/85">
                    {toGo} more day{toGo === 1 ? "" : "s"} of practice to get there.
                  </p>
                </div>
              </div>
              <div className="mt-4 flex items-center gap-2">
                <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-card-2">
                  <div
                    className="h-full rounded-full bg-success"
                    style={{ width: `${Math.round((streak / nextGoal) * 100)}%` }}
                  />
                </div>
                <span className="text-xs font-bold tabular-nums text-muted">
                  {streak}/{nextGoal}
                </span>
              </div>
            </div>

            <Link
              href="/streak"
              onClick={close}
              className="btn-3d mt-4 block rounded-xl bg-primary-strong py-2.5 text-center text-sm font-black tracking-wide text-white"
            >
              VIEW MORE
            </Link>
          </div>
        </>
      )}
    </StatPopover>
  );
}
