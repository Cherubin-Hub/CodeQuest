"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Logo } from "@/components/brand/Logo";
import { openSearch } from "./CommandPalette";
import { openThemePicker } from "@/components/theme/ThemePicker";
import { useTheme } from "@/components/theme/ThemeProvider";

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
      className={`group flex items-center gap-3 rounded-xl border px-3 py-[7px] text-[1.02rem] font-bold transition-colors ${
        active ? "border-line-2 bg-card-2 text-ink" : "border-transparent text-ink/90 hover:bg-card"
      }`}
    >
      <span className="relative text-[1.35rem] leading-none">
        {item.icon}
        {item.dot && <span className="absolute -right-1 -top-1 h-2.5 w-2.5 rounded-full bg-primary ring-2 ring-panel" />}
      </span>
      {item.label}
    </Link>
  );
}

export function Sidebar({ missionsReady }: { missionsReady: boolean }) {
  const pathname = usePathname();
  const isActive = (href: string) => isActivePath(pathname, href);

  return (
    <aside className="sticky top-0 hidden h-screen w-[200px] shrink-0 flex-col border-r border-line bg-panel px-2 py-5 lg:flex">
      <Logo />
      <nav className="no-scrollbar mt-5 flex-1 space-y-3 overflow-y-auto">
        {SECTIONS.map((s) => (
          <div key={s.title}>
            <p className="px-3 pb-1 text-[0.7rem] font-extrabold uppercase tracking-wider text-muted">{s.title}</p>
            <div className="space-y-0.5">
              {s.items.map((item) => (
                <NavLink
                  key={item.href}
                  item={item.href === "/missions" ? { ...item, dot: missionsReady } : item}
                  active={isActive(item.href)}
                />
              ))}
            </div>
          </div>
        ))}
      </nav>
      <div className="space-y-0.5 border-t border-line pt-3">
        <button
          type="button"
          onClick={openSearch}
          className="flex w-full items-center gap-3 rounded-xl px-3 py-[7px] text-[1.02rem] font-bold text-ink/90 hover:bg-card"
        >
          <span className="text-[1.3rem] leading-none">🔍</span>
          Search
          <kbd className="ml-auto rounded border border-line-2 bg-card px-1.5 py-0.5 text-[0.65rem] font-bold text-muted">
            Ctrl K
          </kbd>
        </button>
        <ThemeButton />
        <NavLink item={{ href: "/profile", label: "Profile", icon: "👾" }} active={isActive("/profile")} />
      </div>
    </aside>
  );
}

/** Opens the theme picker; the small switch flips dark / light in one click. */
function ThemeButton() {
  const { light, setMode } = useTheme();
  return (
    <div className="flex items-center gap-1">
      <button
        type="button"
        onClick={openThemePicker}
        className="flex flex-1 items-center gap-3 rounded-xl px-3 py-[7px] text-[1.02rem] font-bold text-ink/90 hover:bg-card"
      >
        <span className="text-[1.3rem] leading-none">🎨</span>
        Theme
      </button>
      <button
        type="button"
        onClick={() => setMode(light ? "dark" : "light")}
        aria-label={light ? "Switch to dark mode" : "Switch to light mode"}
        title={light ? "Dark mode" : "Light mode"}
        className="relative h-7 w-12 shrink-0 rounded-full border border-line bg-card-2"
      >
        <span
          className={`absolute top-0.5 grid h-[22px] w-[22px] place-items-center rounded-full bg-card text-xs shadow transition-[left] duration-300 ${
            light ? "left-[22px]" : "left-0.5"
          }`}
        >
          {light ? "☀️" : "🌙"}
        </span>
      </button>
    </div>
  );
}

/** Bottom tab bar for small screens. */
export function MobileNav() {
  const pathname = usePathname();
  const items: Item[] = [
    { href: "/", label: "Journey", icon: "🗺️" },
    { href: "/missions", label: "Missions", icon: "🚩" },
    { href: "/leaderboard", label: "League", icon: "🏆" },
    { href: "/profile", label: "Profile", icon: "👾" },
  ];
  return (
    <nav className="fixed inset-x-0 bottom-0 z-30 flex border-t border-line bg-panel lg:hidden">
      {items.map((i) => {
        const active = isActivePath(pathname, i.href);
        return (
          <Link
            key={i.href}
            href={i.href}
            className={`flex flex-1 flex-col items-center gap-0.5 py-2 text-[0.7rem] font-bold ${active ? "text-primary" : "text-muted"}`}
          >
            <span className="text-xl leading-none">{i.icon}</span>
            {i.label}
          </Link>
        );
      })}
    </nav>
  );
}
