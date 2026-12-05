---
title: Filtering with searchParams
kind: theory_practice
---
=== theory
The part of a URL after `?` is the **query string**: in `/shop?color=red&size=m`, `color` is `red` and `size` is `m`. It's perfect for filters and sorting, because the state lives in the URL: it can be bookmarked, shared and reloaded.

A page receives it through the `searchParams` prop. Like `params`, it's a **Promise** in Next.js 16, so await it:

```jsx
// app/page.jsx
export default async function Home({ searchParams }) {
  const { genre } = await searchParams;   // "/?genre=jazz" -> "jazz"
  const albums = await getAlbums();
  const shown = genre ? albums.filter((a) => a.genre === genre) : albums;
  // ...
}
```

A missing key is `undefined`, so `/` shows everything. (A key repeated in the URL, like `?tag=a&tag=b`, arrives as an array.)

To change the filter, just link to a URL with a different query: `<Link href="/?genre=jazz">Jazz</Link>`. The page renders again on the server with the new value. Reading `searchParams` makes the page render on every request, which is what you want for filters.
=== task
Add a difficulty filter to the trail finder in `app/page.jsx`:

1. Await `searchParams` and read `level` from it.
2. Show only trails whose `level` matches; show all trails when there is no `level`.
3. Change the `h2` to `Showing: <level> trails`, or `Showing: all trails` without a filter (e.g. `Showing: easy trails`).
4. Add a `nav` above the list with three Links: `All` → `/`, `Easy` → `/?level=easy`, `Hard` → `/?level=hard`.
=== hint
`const { level } = await searchParams;` then `const shown = level ? trails.filter((t) => t.level === level) : trails;` and `Showing: {level ?? "all"} trails`.
=== setup
==> lib/trails.js <==
const trails = [
  { id: 1, name: "Fern Gully Loop", level: "easy", km: 4 },
  { id: 2, name: "Eagle Ridge", level: "hard", km: 14 },
  { id: 3, name: "Lakeside Stroll", level: "easy", km: 3 },
  { id: 4, name: "Granite Stairs", level: "hard", km: 9 },
  { id: 5, name: "Old Mill Path", level: "medium", km: 7 },
];

export async function getTrails() {
  return trails;
}
=== starter
import Link from "next/link";
import { getTrails } from "@/lib/trails";

export default async function Home() {
  const trails = await getTrails();
  // Read the level filter from searchParams

  return (
    <main>
      <h1>Trail Finder</h1>
      {/* Add the nav with All, Easy and Hard links */}
      <h2>Showing: all trails</h2>
      <ul>
        {trails.map((trail) => (
          <li key={trail.id}>
            {trail.name} ({trail.km} km)
          </li>
        ))}
      </ul>
    </main>
  );
}
=== solution
import Link from "next/link";
import { getTrails } from "@/lib/trails";

export default async function Home({ searchParams }) {
  const { level } = await searchParams;
  const trails = await getTrails();
  const shown = level ? trails.filter((trail) => trail.level === level) : trails;

  return (
    <main>
      <h1>Trail Finder</h1>
      <nav>
        <Link href="/">All</Link>
        <Link href="/?level=easy">Easy</Link>
        <Link href="/?level=hard">Hard</Link>
      </nav>
      <h2>Showing: {level ?? "all"} trails</h2>
      <ul>
        {shown.map((trail) => (
          <li key={trail.id}>
            {trail.name} ({trail.km} km)
          </li>
        ))}
      </ul>
    </main>
  );
}
=== tests
expr | Without a filter all 5 trails show | $$("li").length === 5 && $text("h2") === "Showing: all trails"
expr | /?level=easy shows only the easy trails | (await $visit("/?level=easy"), $$("li").length === 2 && $text("h2") === "Showing: easy trails" && $text("li") === "Fern Gully Loop (4 km)")
expr | The Hard link filters the list | (await $click("nav a[href='/?level=hard']"), $url() === "/?level=hard" && $$("li").length === 2 && $text("h2") === "Showing: hard trails")
expr | The All link goes back to every trail | (await $visit("/?level=hard"), await $click("nav a[href='/']"), $$("li").length === 5)
code | The page awaits searchParams | /await\s+searchParams/
