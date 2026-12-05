---
title: Sending Visitors Elsewhere with redirect
kind: theory_practice
---
=== theory
Websites change. A page moves, a product gets a new name, but old links are still out there. Instead of showing a 404, you can **redirect** visitors to the right place.

In a Server Component, call `redirect()` from `next/navigation`:

```jsx
// app/opening-hours/page.jsx
import { redirect } from "next/navigation";

export default function OldHoursPage() {
  redirect("/visit");
}
```

Anyone who opens `/opening-hours` lands on `/visit`. The address bar updates too.

You can also redirect based on data, for example when a record has moved:

```jsx
const board = await getBoardGame(slug);
if (board.movedTo) {
  redirect(`/games/${board.movedTo}`);
}
```

A few things to know:

- `redirect()` works by **throwing** a special signal that Next.js catches, so code after it never runs. Don't call it inside a `try` block, or your `catch` would grab that signal.
- By default it answers with a temporary **307** redirect. For a move that's forever, there's also `permanentRedirect()` (308).
- It works in Server Components, Server Actions and route handlers. In Client Components, use `useRouter` for clicks instead.
=== task
Ember Roasters renamed some pages. Add two redirects:

1. Create `app/old-menu/page.jsx`. Its page component calls `redirect("/menu")`, so `/old-menu` sends visitors to the menu.
2. In `app/beans/[slug]/page.jsx`, some beans have a `renamedTo` field. When the bean has one, call `redirect` to `/beans/` followed by that new slug, before rendering anything. (For example `/beans/sunrise-blend` goes to `/beans/morning-blend`.)

Import `redirect` from `next/navigation` in both files.
=== hint
In the bean page, after `getBean(slug)`, add an `if (bean.renamedTo)` check that calls ``redirect(`/beans/${bean.renamedTo}`)``.
=== setup
==> lib/beans.js <==
export const beans = [
  { slug: "morning-blend", name: "Morning Blend", origin: "Brazil and Ethiopia" },
  { slug: "sunrise-blend", name: "Sunrise Blend", renamedTo: "morning-blend" },
  { slug: "dark-ember", name: "Dark Ember", origin: "Sumatra" },
];

export async function getBean(slug) {
  return beans.find((bean) => bean.slug === slug) ?? null;
}
=== starter
==> app/menu/page.jsx <==
import Link from "next/link";

export default function MenuPage() {
  return (
    <main>
      <h1>Our Menu</h1>
      <ul>
        <li><Link href="/beans/morning-blend">Morning Blend</Link></li>
        <li><Link href="/beans/dark-ember">Dark Ember</Link></li>
      </ul>
    </main>
  );
}

==> app/beans/[slug]/page.jsx <==
import { notFound } from "next/navigation";
import { getBean } from "@/lib/beans";

export default async function BeanPage({ params }) {
  const { slug } = await params;
  const bean = await getBean(slug);
  if (!bean) notFound();
  // Redirect renamed beans here

  return (
    <main>
      <h1>{bean.name}</h1>
      <p>Origin: {bean.origin}</p>
    </main>
  );
}
=== solution
==> app/menu/page.jsx <==
import Link from "next/link";

export default function MenuPage() {
  return (
    <main>
      <h1>Our Menu</h1>
      <ul>
        <li><Link href="/beans/morning-blend">Morning Blend</Link></li>
        <li><Link href="/beans/dark-ember">Dark Ember</Link></li>
      </ul>
    </main>
  );
}

==> app/old-menu/page.jsx <==
import { redirect } from "next/navigation";

export default function OldMenuPage() {
  redirect("/menu");
}

==> app/beans/[slug]/page.jsx <==
import { notFound, redirect } from "next/navigation";
import { getBean } from "@/lib/beans";

export default async function BeanPage({ params }) {
  const { slug } = await params;
  const bean = await getBean(slug);
  if (!bean) notFound();
  if (bean.renamedTo) {
    redirect(`/beans/${bean.renamedTo}`);
  }

  return (
    <main>
      <h1>{bean.name}</h1>
      <p>Origin: {bean.origin}</p>
    </main>
  );
}
=== tests
expr | /old-menu redirects to /menu | (await $visit("/old-menu"), $path() === "/menu" && $text("h1") === "Our Menu")
expr | /beans/sunrise-blend redirects to /beans/morning-blend | (await $visit("/beans/sunrise-blend"), $path() === "/beans/morning-blend" && $text("h1") === "Morning Blend")
expr | Beans that weren't renamed still show normally | (await $visit("/beans/dark-ember"), $path() === "/beans/dark-ember" && $text("p") === "Origin: Sumatra")
code | redirect is imported from next/navigation | /import\s*\{[^}]*\bredirect\b[^}]*\}\s*from\s*["']next\/navigation["']/
