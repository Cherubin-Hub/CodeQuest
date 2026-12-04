"use client";

import Link from "next/link";
import { Terminal } from "lucide-react";
import { StatPopover } from "./StatPopover";

export type StartedCourse = { slug: string; title: string; step: number; completed: number; total: number };

/** Path icon in the top bar: the learner's journeys and their progress. */
export function JourneyButton({
  pathTitle,
  step,
  totalSteps,
  courseTitle,
  percent,
  started,
}: {
  pathTitle: string;
  step: number;
  totalSteps: number;
  courseTitle: string;
  percent: number;
  started: StartedCourse[];
}) {
  return (
    <StatPopover
      label="My journeys"
      triggerClassName="text-primary"
      panelClassName="w-[310px] p-4"
      trigger={<Terminal size={20} />}
    >
      {(close) => (
        <>
          <h3 className="text-lg font-black">My Journeys</h3>

          <Link
            href="/"
            onClick={close}
            className="mt-3 flex items-center gap-3 rounded-xl border border-line-2 bg-card-2 p-3 transition-colors hover:border-primary/60"
          >
            <span className="text-3xl leading-none" aria-hidden>
              💻
            </span>
            <span className="min-w-0 flex-1">
              <span className="block font-extrabold">{pathTitle}</span>
              <span className="block truncate text-xs text-muted">
                Step {step} of {totalSteps}: {courseTitle}
              </span>
              <span className="mt-1.5 block h-1.5 overflow-hidden rounded-full bg-line">
                <span className="block h-full rounded-full bg-primary" style={{ width: `${percent}%` }} />
              </span>
            </span>
          </Link>

          {started.length > 0 && (
            <ul className="mt-3 space-y-1">
              {started.map((c) => (
                <li key={c.slug}>
                  <Link
                    href="/"
                    onClick={close}
                    className="flex items-center gap-3 rounded-lg px-2 py-1.5 hover:bg-card-2"
                  >
                    <span
                      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#f7df1e] text-xs font-black text-[#1d1e20]"
                      aria-hidden
                    >
                      JS
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-extrabold">{c.title}</span>
                      <span className="block text-xs text-muted">
                        Step {c.step} · {c.completed}/{c.total} lessons
                      </span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}

          <Link
            href="/journeys"
            onClick={close}
            className="btn-3d mt-4 block rounded-xl bg-primary-strong py-2.5 text-center text-sm font-black tracking-wide text-white"
          >
            BROWSE JOURNEYS
          </Link>
        </>
      )}
    </StatPopover>
  );
}
