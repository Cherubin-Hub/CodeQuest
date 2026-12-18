"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSyncExternalStore } from "react";
import { Bit, Wordmark } from "@/components/brand/Bit";
import { openSearch } from "./CommandPalette";
import { newsClientSession, NEWS_SEEN_EVENT } from "@/lib/news-session";
import { LATEST_NEWS } from "@/lib/news";

function subscribeNews(listener: () => void) {
  window.addEventListener(NEWS_SEEN_EVENT, listener);
  return () => window.removeEventListener(NEWS_SEEN_EVENT, listener);
}

type Item = { href: string; label: string; icon: string; dot?: boolean };

const SECTIONS: { title: string; items: Item[] }[] = [
  {
    title: "Learn",
    items: [
      { href: "/", label: "Journey", icon: "🗺️" },
      { href: "/practice", label: "Practice", icon: "🏋️" },
      { href: "/projects", label: "Projects", icon: "🎨" },
    ],
  },
  { title: "Career", items: [{ href: "/interview", label: "Interview", icon: "💼" }] },
  {
    title: "Progress",
    items: [
      { href: "/missions", label: "Missions", icon: "🚩" },
      { href: "/leaderboard", label: "Leaderboard", icon: "🏆" },
      { href: "/squads", label: "Squads", icon: "👥" },
    ],
  },
  { title: "CodeQuest", items: [{ href: "/news", label: "News", icon: "📰" }] },
];

/** "/" (Journey) also stays highlighted while browsing journeys. */
function isActivePath(pathname: string, href: string) {
  if (href === "/") return pathname === "/" || pathname.startsWith("/journeys");
  return pathname.startsWith(href);
}

function NavLink({ item, active }: { item: Item; active: boolean }) {
  return (
    <Link
      href={item.href}
      aria-current={active ? "page" : undefined}
      className={`group flex items-center gap-3 rounded-xl border-2 px-3 py-2 font-extrabold transition-colors ${
        active ? "border-line bg-card text-gem" : "border-transparent text-muted hover:text-ink"
      }`}
    >
      <span className="relative w-[22px] text-center text-lg leading-none" aria-hidden>
        {item.icon}
        {item.dot && <span className="absolute -right-1 -top-1 h-2.5 w-2.5 rounded-full bg-gem ring-2 ring-panel" />}
      </span>
      {item.label}
      {item.dot && <span className="sr-only"> (new)</span>}
    </Link>
  );
}

export function Sidebar({ missionsReady, newsUnread = false, newsUserId = "" }: { missionsReady: boolean; newsUnread?: boolean; newsUserId?: string }) {
  const pathname = usePathname();
  const isActive = (href: string) => isActivePath(pathname, href);
  const newsSeen = useSyncExternalStore(subscribeNews, () => newsClientSession.isSeen(newsUserId, LATEST_NEWS.id), () => false);

  return (
    <aside className="sticky top-0 hidden h-screen w-[230px] shrink-0 flex-col gap-1 border-r-2 border-line bg-panel px-3.5 py-[18px] lg:flex">
      <Link href="/" className="mx-1.5 mb-[18px] flex items-center gap-[9px] text-[21px]" aria-label="CodeQuest home">
        <Bit size={34} />
        <Wordmark />
      </Link>
      <nav aria-label="Main" className="no-scrollbar flex-1 overflow-y-auto">
        {SECTIONS.map((s) => (
          <div key={s.title}>
            <p className="mx-3 mb-1 mt-3.5 text-[11px] font-extrabold uppercase tracking-[0.12em] text-faint">{s.title}</p>
            <div className="flex flex-col gap-1">
              {s.items.map((item) => (
                <NavLink
                  key={item.href}
                  item={item.href === "/missions" ? { ...item, dot: missionsReady } : item.href === "/news" ? { ...item, dot: newsUnread && !newsSeen } : item}
                  active={isActive(item.href)}
                />
              ))}
            </div>
          </div>
        ))}
      </nav>
      <div className="flex flex-col gap-1 pt-3">
        <button
          type="button"
          onClick={openSearch}
          className="flex items-center justify-center gap-1.5 rounded-full border-2 border-line bg-card px-3 py-[7px] font-black text-muted hover:text-ink"
        >
          <span aria-hidden>🔍</span> Search
          <kbd className="rounded-md border-2 border-line px-[5px] text-[11px] font-extrabold">Ctrl K</kbd>
        </button>
        <NavLink item={{ href: "/profile", label: "Profile", icon: "👾" }} active={isActive("/profile")} />
      </div>
    </aside>
  );
}

/** Bottom tab bar for small screens. */
export function MobileNav() {
  const pathname = usePathname();
  const items: Item[] = [
    { href: "/", label: "Journey", icon: "🗺️" },
    { href: "/missions", label: "Missions", icon: "🚩" },
    { href: "/leaderboard", label: "League", icon: "🏆" },
    { href: "/news", label: "News", icon: "📰" },
    { href: "/profile", label: "Profile", icon: "👾" },
  ];
  return (
    <nav aria-label="Main" className="fixed inset-x-0 bottom-0 z-30 flex border-t-2 border-line bg-panel pb-[env(safe-area-inset-bottom)] lg:hidden">
      {items.map((i) => {
        const active = isActivePath(pathname, i.href);
        return (
          <Link
            key={i.href}
            href={i.href}
            aria-current={active ? "page" : undefined}
            className={`flex flex-1 flex-col items-center gap-0.5 py-2 text-[0.7rem] font-bold ${active ? "text-gem" : "text-muted"}`}
          >
            <span className="text-xl leading-none" aria-hidden>
              {i.icon}
            </span>
            {i.label}
          </Link>
        );
      })}
    </nav>
  );
}
