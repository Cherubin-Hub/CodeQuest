import { Suspense } from "react";
import { Sidebar, MobileNav } from "@/components/shell/Sidebar";
import { CommandPalette } from "@/components/shell/CommandPalette";
import { ShellColumns } from "@/components/shell/ShellColumns";
import { RightRail } from "@/components/rail/RightRail";
import { RightRailSkeleton } from "@/components/ui/Skeleton";
import { ThemePicker } from "@/components/theme/ThemePicker";
import { getDailyMissions, getJourney } from "@/lib/data";

// The shell renders immediately; each data-backed piece streams in behind its own
// Suspense boundary so loading.tsx skeletons show instead of a blank page.

async function SidebarWithData() {
  const missions = await getDailyMissions();
  return <Sidebar missionsReady={missions.some((m) => !m.claimed && m.progress >= m.target)} />;
}

async function CommandPaletteWithData() {
  const journey = await getJourney();
  return <CommandPalette lessons={journey?.allLessons ?? []} />;
}

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen">
      <Suspense fallback={<Sidebar missionsReady={false} />}>
        <SidebarWithData />
      </Suspense>
      <ShellColumns
        rail={
          <Suspense fallback={<RightRailSkeleton />}>
            <RightRail />
          </Suspense>
        }
      >
        {children}
      </ShellColumns>
      <MobileNav />
      <Suspense fallback={null}>
        <CommandPaletteWithData />
      </Suspense>
      <ThemePicker />
    </div>
  );
}
