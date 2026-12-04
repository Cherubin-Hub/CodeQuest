import { Sidebar, MobileNav } from "@/components/shell/Sidebar";
import { CommandPalette } from "@/components/shell/CommandPalette";
import { RightRail } from "@/components/rail/RightRail";
import { getDailyMissions, getJourney } from "@/lib/data";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const [journey, missions] = await Promise.all([getJourney(), getDailyMissions()]);
  const missionsReady = missions.some((m) => !m.claimed && m.progress >= m.target);

  return (
    <div className="flex min-h-screen">
      <Sidebar missionsReady={missionsReady} />
      <div className="flex min-w-0 flex-1 justify-center gap-8 px-4 pb-24 pt-8 sm:px-8 lg:pb-10">
        <main className="w-full min-w-0 max-w-[640px] lg:max-w-[480px]">{children}</main>
        <RightRail />
      </div>
      <MobileNav />
      <CommandPalette lessons={journey?.allLessons ?? []} />
    </div>
  );
}
