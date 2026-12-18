"use client";

import { usePathname } from "next/navigation";

/** Pages that use the full content width and hide the right rail. */
const WIDE_ROUTES = ["/journeys"];

/** Centre column (sticky top bar + page) and the right rail; wide pages drop the rail. */
export function ShellColumns({ children, topbar, rail }: { children: React.ReactNode; topbar: React.ReactNode; rail: React.ReactNode }) {
  const pathname = usePathname();
  const wide = WIDE_ROUTES.some((r) => pathname === r || pathname.startsWith(`${r}/`));

  return (
    <>
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 flex items-center gap-2.5 border-b-2 border-line bg-bg/80 px-4 py-3 backdrop-blur-md sm:px-7">
          {topbar}
        </header>
        <main id="main-content" className={`mx-auto w-full min-w-0 px-4 pb-24 pt-6 sm:px-6 lg:pb-10 ${wide ? "max-w-[880px]" : "max-w-[620px]"}`}>{children}</main>
      </div>
      {!wide && (
        <aside aria-label="Your progress" className="no-scrollbar sticky top-0 hidden h-screen w-[300px] shrink-0 flex-col gap-3.5 overflow-y-auto border-l-2 border-line bg-panel p-[18px] lg:flex">
          {rail}
        </aside>
      )}
    </>
  );
}
