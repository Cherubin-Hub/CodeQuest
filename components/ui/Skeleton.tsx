/** Placeholder shapes shown while server data streams in. */

export function Skeleton({ className = "" }: { className?: string }) {
  // Default corner radius only when the caller didn't pick one (e.g. rounded-full).
  const radius = /\brounded(-|\b)/.test(className) ? "" : "rounded-md";
  return <div aria-hidden className={`skeleton ${radius} ${className}`} />;
}

function CardShell({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <div className={`rounded-xl border border-line bg-card p-4 ${className}`}>{children}</div>;
}

/** Wrapper that announces loading to screen readers once. */
function Loading({ label, children, className = "" }: { label: string; children: React.ReactNode; className?: string }) {
  return (
    <div role="status" aria-busy="true" className={className}>
      <span className="sr-only">{label}</span>
      {children}
    </div>
  );
}

export function StatsBarSkeleton() {
  return (
    <div className="flex items-center justify-between px-2 py-1.5">
      <Skeleton className="h-5 w-5" />
      <Skeleton className="h-5 w-10" />
      <Skeleton className="h-5 w-10" />
      <Skeleton className="h-5 w-10" />
    </div>
  );
}

export function RightRailSkeleton() {
  return (
    <aside className="hidden w-[290px] shrink-0 space-y-3 lg:block" aria-hidden>
      <StatsBarSkeleton />
      <CardShell>
        <div className="flex items-center gap-3">
          <Skeleton className="h-4 w-16" />
          <Skeleton className="h-1.5 flex-1 rounded-full" />
        </div>
        <Skeleton className="mt-2 ml-5 h-3 w-32" />
      </CardShell>
      <CardShell>
        <div className="flex justify-between">
          <Skeleton className="h-4 w-28" />
          <Skeleton className="h-4 w-9" />
        </div>
        <div className="mt-3 flex items-center gap-4">
          <Skeleton className="h-12 w-11 rounded-lg" />
          <div className="flex-1 space-y-2">
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-3 w-36" />
          </div>
        </div>
      </CardShell>
      <CardShell>
        <div className="flex justify-between">
          <Skeleton className="h-4 w-28" />
          <Skeleton className="h-4 w-9" />
        </div>
        <div className="mt-4 space-y-4">
          {[0, 1, 2].map((i) => (
            <div key={i} className="flex items-center gap-3">
              <div className="flex-1 space-y-2">
                <Skeleton className="h-3.5 w-3/4" />
                <Skeleton className="h-2.5 w-full rounded-full" />
              </div>
              <Skeleton className="h-8 w-8 rounded-lg" />
            </div>
          ))}
        </div>
      </CardShell>
    </aside>
  );
}

export function JourneySkeleton() {
  return (
    <Loading label="Loading your journey" className="space-y-3">
      <div className="lg:hidden">
        <StatsBarSkeleton />
      </div>
      <CardShell>
        <Skeleton className="h-3 w-52" />
        <div className="mt-3 flex items-end justify-between gap-3">
          <div className="flex-1 space-y-2">
            <Skeleton className="h-5 w-40" />
            <Skeleton className="h-3 w-28" />
          </div>
          <Skeleton className="h-9 w-28 rounded-lg" />
        </div>
        <div className="mt-4 flex gap-2">
          <Skeleton className="h-8 w-20 rounded-lg" />
          <Skeleton className="h-8 w-28 rounded-lg" />
        </div>
        <Skeleton className="mt-4 h-2 w-full rounded-full" />
        <div className="mt-3 flex gap-1">
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <Skeleton key={i} className="h-1.5 flex-1 rounded-full" />
          ))}
        </div>
      </CardShell>
      {[5, 0, 0, 0].map((rows, i) => (
        <CardShell key={i}>
          <Skeleton className="h-3 w-20" />
          <div className="mt-2 flex items-center justify-between">
            <Skeleton className="h-5 w-36" />
            <Skeleton className="h-3 w-16" />
          </div>
          <Skeleton className="mt-3 h-1.5 w-full rounded-full" />
          {rows > 0 && (
            <div className="mt-4 space-y-3">
              {Array.from({ length: rows }, (_, r) => (
                <div key={r} className="flex items-center gap-3">
                  <Skeleton className="h-8 w-8 rounded-lg" />
                  <Skeleton className="h-4 flex-1" />
                  <Skeleton className="h-5 w-24 rounded-full" />
                </div>
              ))}
            </div>
          )}
        </CardShell>
      ))}
    </Loading>
  );
}

function HeaderSkeleton() {
  return (
    <CardShell className="p-5">
      <Skeleton className="h-3 w-24" />
      <Skeleton className="mt-2 h-7 w-44" />
      <Skeleton className="mt-3 h-3 w-full" />
      <Skeleton className="mt-2 h-3 w-2/3" />
    </CardShell>
  );
}

export function LeaderboardSkeleton() {
  return (
    <Loading label="Loading leaderboard" className="space-y-3">
      <HeaderSkeleton />
      <div className="overflow-hidden rounded-xl border border-line bg-card">
        {Array.from({ length: 8 }, (_, i) => (
          <div key={i} className="flex items-center gap-3 border-b border-line px-4 py-3 last:border-b-0">
            <Skeleton className="h-5 w-7" />
            <Skeleton className="h-9 w-9 rounded-full" />
            <div className="flex-1 space-y-1.5">
              <Skeleton className="h-4 w-32" />
              <Skeleton className="h-3 w-24" />
            </div>
            <Skeleton className="h-4 w-14" />
          </div>
        ))}
      </div>
    </Loading>
  );
}

export function MissionsSkeleton() {
  return (
    <Loading label="Loading missions" className="space-y-3">
      <HeaderSkeleton />
      <CardShell className="space-y-5 p-5">
        {[0, 1, 2].map((i) => (
          <div key={i} className="flex items-center gap-3">
            <Skeleton className="h-10 w-10 rounded-lg" />
            <div className="flex-1 space-y-2">
              <Skeleton className="h-4 w-1/2" />
              <Skeleton className="h-2.5 w-full rounded-full" />
            </div>
            <Skeleton className="h-9 w-9 rounded-lg" />
          </div>
        ))}
      </CardShell>
    </Loading>
  );
}

export function ProfileSkeleton() {
  return (
    <Loading label="Loading profile" className="space-y-3">
      <CardShell className="p-5">
        <div className="flex items-center gap-4">
          <Skeleton className="h-16 w-16 rounded-full" />
          <div className="space-y-2">
            <Skeleton className="h-6 w-40" />
            <Skeleton className="h-3 w-24" />
          </div>
        </div>
        <Skeleton className="mt-5 h-3 w-full" />
        <Skeleton className="mt-2 h-2 w-full rounded-full" />
        <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
          {[0, 1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-16 rounded-lg" />
          ))}
        </div>
      </CardShell>
      <CardShell className="p-5">
        <Skeleton className="h-4 w-40" />
        <div className="mt-4 space-y-3">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="flex items-center gap-3">
              <Skeleton className="h-7 w-7 rounded-lg" />
              <Skeleton className="h-4 flex-1" />
              <Skeleton className="h-3 w-12" />
            </div>
          ))}
        </div>
      </CardShell>
      <CardShell className="p-5">
        <Skeleton className="h-4 w-24" />
        <Skeleton className="mt-4 h-10 w-full rounded-lg" />
        <Skeleton className="mt-3 h-10 w-full rounded-lg" />
      </CardShell>
    </Loading>
  );
}

export function StreakSkeleton() {
  return (
    <Loading label="Loading streak calendar" className="space-y-3">
      <CardShell className="flex items-center gap-4 p-5">
        <div className="flex-1 space-y-2">
          <Skeleton className="h-7 w-44" />
          <Skeleton className="h-3 w-64" />
        </div>
        <Skeleton className="h-12 w-10 rounded-full" />
      </CardShell>
      <CardShell className="p-5">
        <div className="flex items-center justify-between">
          <Skeleton className="h-6 w-6" />
          <Skeleton className="h-5 w-32" />
          <Skeleton className="h-6 w-6" />
        </div>
        <div className="mt-5 grid grid-cols-7 gap-y-3">
          {Array.from({ length: 35 }, (_, i) => (
            <span key={i} className="flex justify-center">
              <Skeleton className="h-9 w-9 rounded-full" />
            </span>
          ))}
        </div>
      </CardShell>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <Skeleton key={i} className="h-16 rounded-xl" />
        ))}
      </div>
    </Loading>
  );
}

export function JourneysSkeleton() {
  return (
    <Loading label="Loading journeys" className="space-y-8">
      <div className="flex items-center gap-4">
        <Skeleton className="h-8 w-32" />
        <Skeleton className="h-10 flex-1 rounded-xl sm:max-w-xs" />
      </div>
      <div className="space-y-3">
        <Skeleton className="h-5 w-40" />
        <Skeleton className="h-24 w-full rounded-xl" />
      </div>
      <div className="space-y-3">
        <Skeleton className="h-5 w-36" />
        <div className="grid gap-3 sm:grid-cols-2">
          {Array.from({ length: 6 }, (_, i) => (
            <Skeleton key={i} className="h-24 rounded-xl" />
          ))}
        </div>
      </div>
      <div className="space-y-3">
        <Skeleton className="h-5 w-24" />
        <div className="grid grid-cols-1 gap-3 min-[420px]:grid-cols-2 md:grid-cols-3">
          {Array.from({ length: 9 }, (_, i) => (
            <Skeleton key={i} className="h-16 rounded-xl" />
          ))}
        </div>
      </div>
    </Loading>
  );
}

export function LessonSkeleton() {
  return (
    <Loading label="Loading lesson" className="flex h-screen flex-col">
      <div className="flex h-14 shrink-0 items-center gap-4 border-b border-line bg-panel px-4">
        <Skeleton className="h-7 w-7 rounded-lg" />
        <Skeleton className="hidden h-4 w-28 sm:block" />
        <div className="flex max-w-md flex-1 gap-1">
          {[0, 1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-2 flex-1 rounded-full" />
          ))}
        </div>
        <span className="ml-auto flex shrink-0 items-center gap-2 text-sm font-extrabold text-primary" aria-hidden>
          <span className="h-4 w-4 animate-spin rounded-full border-2 border-primary/30 border-t-primary motion-reduce:animate-none" />
          Loading lesson…
        </span>
      </div>
      <div className="grid min-h-0 flex-1 grid-cols-1 lg:grid-cols-[minmax(340px,1fr)_minmax(0,1.25fr)]">
        <div className="border-b border-line p-5 sm:p-8 lg:border-b-0 lg:border-r">
          <div className="mx-auto max-w-2xl space-y-3">
            <Skeleton className="h-8 w-2/3" />
            <Skeleton className="mt-4 h-4 w-full" />
            <Skeleton className="h-4 w-11/12" />
            <Skeleton className="h-4 w-4/5" />
            <Skeleton className="h-24 w-full rounded-lg" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-3/4" />
          </div>
        </div>
        <div className="flex min-h-[320px] flex-col">
          <div className="flex-1 bg-sunken" />
          <div className="flex items-center justify-end gap-2 border-t border-line p-3">
            <Skeleton className="h-10 w-24 rounded-xl" />
            <Skeleton className="h-10 w-28 rounded-xl" />
          </div>
        </div>
      </div>
    </Loading>
  );
}
