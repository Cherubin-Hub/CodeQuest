import { Suspense } from "react";
import { Sidebar, MobileNav } from "@/components/shell/Sidebar";
import { CommandPalette } from "@/components/shell/CommandPalette";
import { ShellColumns } from "@/components/shell/ShellColumns";
import { TopBar, TopBarSkeleton } from "@/components/shell/TopBar";
import { RightRail } from "@/components/rail/RightRail";
import { getDailyMissions, getJourney, getNewsStatus } from "@/lib/data";
import { NewsPopup } from "@/components/news/NewsPopup";

// The shell renders immediately; each data-backed piece streams in behind its own
// Suspense boundary so skeletons show instead of a blank page.
// The map-theme picker is hidden for now: the quest road is the only journey map.

async function SidebarWithData() {
  const [missions, news] = await Promise.all([getDailyMissions(), getNewsStatus()]);
  return <Sidebar key={news.userId} missionsReady={missions.some((m) => !m.claimed && m.progress >= m.target)} newsUnread={news.unread} newsUserId={news.userId} />;
}

async function NewsWithData() {
  const news = await getNewsStatus();
  return <NewsPopup key={news.userId} userId={news.userId} unread={news.unread} />;
}

async function CommandPaletteWithData() {
  const journey = await getJourney();
  return <CommandPalette lessons={journey?.allLessons ?? []} />;
}

function RailSkeleton() {
  return (
    <>
      {[84, 170, 96, 96].map((h, i) => (
        <div key={i} className="sk shrink-0 rounded-[18px]" style={{ height: h }} aria-hidden />
      ))}
    </>
  );
}

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen">
      <Suspense fallback={<Sidebar missionsReady={false} />}>
        <SidebarWithData />
      </Suspense>
      <ShellColumns
        topbar={
          <Suspense fallback={<TopBarSkeleton />}>
            <TopBar />
          </Suspense>
        }
        rail={
          <Suspense fallback={<RailSkeleton />}>
            <RightRail />
          </Suspense>
        }
      >
        {children}
      </ShellColumns>
      <MobileNav />
      <Suspense fallback={null}>
        <NewsWithData />
      </Suspense>
      <Suspense fallback={null}>
        <CommandPaletteWithData />
      </Suspense>
    </div>
  );
}
