"use client";

import { usePathname } from "next/navigation";

/** Pages that use the full content width and hide the right rail. */
const WIDE_ROUTES = ["/journeys"];

/** Centre column + right rail; wide pages drop the rail and get more room. */
export function ShellColumns({ children, rail }: { children: React.ReactNode; rail: React.ReactNode }) {
  const pathname = usePathname();
  const wide = WIDE_ROUTES.some((r) => pathname === r || pathname.startsWith(`${r}/`));

  return (
    <div className="flex min-w-0 flex-1 justify-center gap-8 px-4 pb-24 pt-8 sm:px-8 lg:pb-10">
      <main className={`w-full min-w-0 ${wide ? "max-w-[880px]" : "max-w-[640px] lg:max-w-[480px]"}`}>{children}</main>
      {!wide && rail}
    </div>
  );
}
