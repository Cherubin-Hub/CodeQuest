---
title: Recap: Navigation
kind: mastery
---
=== theory
You now have four navigation tools besides `<Link>`:

- `useRouter()` moves from code: `push`, `replace`, `back`, `refresh`.
- `usePathname()` returns the current path, perfect for highlighting the active menu item.
- `useSearchParams()` reads the query string, and `router.replace()` writes a new one.
- `redirect()` in a Server Component sends visitors to another URL before the page renders.

The three hooks come from `next/navigation` and need `"use client"`. `redirect` works on the server.
=== task
Build the navigation for Summit Trails:

1. `components/Nav.jsx`: a Client Component. Use `usePathname()` so the link whose `href` equals the current path gets `aria-current="page"` (others get `undefined`). Links: `/` (Home) and `/trails` (Trails).
2. `components/LevelPicker.jsx`: a Client Component with a `<select name="level">`. Its `value` comes from the `level` search param (use `"all"` when missing). On change, call `router.replace("/trails?level=" + value)`, or `router.replace("/trails")` when the value is `"all"`.
3. Create `app/hikes/page.jsx` that redirects to `/trails` with `redirect()`.

The trails page already filters by `level`.
=== hint
In LevelPicker: `const level = searchParams.get("level") ?? "all";` then `<select name="level" value={level} onChange={(e) => ...}>`.
=== setup
==> lib/trails.js <==
export const trails = [
  { id: 1, name: "Fern Gully Loop", level: "easy" },
  { id: 2, name: "Eagle Ridge", level: "hard" },
  { id: 3, name: "Lakeside Path", level: "easy" },
  { id: 4, name: "Granite Staircase", level: "hard" },
  { id: 5, name: "Misty Falls", level: "medium" },
];

export async function getTrails(level) {
  if (!level || level === "all") return trails;
  return trails.filter((trail) => trail.level === level);
}
=== starter
==> components/Nav.jsx <==
import Link from "next/link";

export default function Nav() {
  return (
    <nav>
      <Link href="/">Home</Link>
      <Link href="/trails">Trails</Link>
    </nav>
  );
}

==> components/LevelPicker.jsx <==
export default function LevelPicker() {
  return (
    <select name="level">
      <option value="all">All levels</option>
      <option value="easy">Easy</option>
      <option value="medium">Medium</option>
      <option value="hard">Hard</option>
    </select>
  );
}

==> app/layout.jsx <==
import Nav from "@/components/Nav";

export const metadata = { title: "Summit Trails" };

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <Nav />
        {children}
      </body>
    </html>
  );
}

==> app/page.jsx <==
export default function Home() {
  return <h1>Summit Trails</h1>;
}

==> app/trails/page.jsx <==
import LevelPicker from "@/components/LevelPicker";
import { getTrails } from "@/lib/trails";

export default async function TrailsPage({ searchParams }) {
  const { level } = await searchParams;
  const list = await getTrails(level);
  return (
    <main>
      <h1>All Trails</h1>
      <LevelPicker />
      <ul>
        {list.map((trail) => (
          <li key={trail.id}>{trail.name}</li>
        ))}
      </ul>
    </main>
  );
}
=== solution
==> components/Nav.jsx <==
"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  { href: "/", label: "Home" },
  { href: "/trails", label: "Trails" },
];

export default function Nav() {
  const pathname = usePathname();
  return (
    <nav>
      {links.map((link) => (
        <Link
          key={link.href}
          href={link.href}
          aria-current={pathname === link.href ? "page" : undefined}
        >
          {link.label}
        </Link>
      ))}
    </nav>
  );
}

==> components/LevelPicker.jsx <==
"use client";
import { useRouter, useSearchParams } from "next/navigation";

export default function LevelPicker() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const level = searchParams.get("level") ?? "all";

  function handleChange(e) {
    const value = e.target.value;
    router.replace(value === "all" ? "/trails" : "/trails?level=" + value);
  }

  return (
    <select name="level" value={level} onChange={handleChange}>
      <option value="all">All levels</option>
      <option value="easy">Easy</option>
      <option value="medium">Medium</option>
      <option value="hard">Hard</option>
    </select>
  );
}

==> app/hikes/page.jsx <==
import { redirect } from "next/navigation";

export default function HikesPage() {
  redirect("/trails");
}

==> app/layout.jsx <==
import Nav from "@/components/Nav";

export const metadata = { title: "Summit Trails" };

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <Nav />
        {children}
      </body>
    </html>
  );
}

==> app/page.jsx <==
export default function Home() {
  return <h1>Summit Trails</h1>;
}

==> app/trails/page.jsx <==
import LevelPicker from "@/components/LevelPicker";
import { getTrails } from "@/lib/trails";

export default async function TrailsPage({ searchParams }) {
  const { level } = await searchParams;
  const list = await getTrails(level);
  return (
    <main>
      <h1>All Trails</h1>
      <LevelPicker />
      <ul>
        {list.map((trail) => (
          <li key={trail.id}>{trail.name}</li>
        ))}
      </ul>
    </main>
  );
}
=== tests
expr | /hikes redirects to /trails, and the Trails link is marked as current | (await $visit("/hikes"), $path() === "/trails" && $("nav a[href='/trails']").getAttribute("aria-current") === "page" && !$("nav a[href='/']").hasAttribute("aria-current"))
expr | Choosing Easy changes the URL to /trails?level=easy | (await $visit("/trails"), await $type("select[name=level]", "easy"), $url() === "/trails?level=easy" && $$("li").length === 2)
expr | Choosing All levels goes back to /trails | (await $visit("/trails?level=hard"), await $type("select[name=level]", "all"), $url() === "/trails" && $$("li").length === 5)
expr | The select shows the level from the URL | (await $visit("/trails?level=medium"), $("select[name=level]").value === "medium")
expr | Nav and LevelPicker are Client Components | $isClient("components/Nav.jsx") && $isClient("components/LevelPicker.jsx")
