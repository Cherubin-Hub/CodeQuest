---
title: Catch-all Routes
kind: theory_practice
---
=== theory
A `[slug]` folder matches exactly **one** segment. Sometimes you want a page that accepts any depth, like `/trails/alps` and `/trails/alps/switzerland/zermatt`. Add three dots for a **catch-all** segment:

```text
app/trails/[...region]/page.jsx
```

Now `region` is an **array** of all the remaining segments:

| URL | `region` |
|---|---|
| `/trails/alps` | `["alps"]` |
| `/trails/alps/switzerland` | `["alps", "switzerland"]` |
| `/trails` | no match (404) |

```jsx
// app/trails/[...region]/page.jsx
export default async function TrailsPage({ params }) {
  const { region } = await params;
  return <p>You are {region.length} levels deep.</p>;
}
```

Want `/trails` itself to match too? Use double brackets, `[[...region]]`, an **optional** catch-all. Then `region` is `undefined` when there are no extra segments.
=== task
Build a breadcrumb page for Trailhead Guides. Create `app/trails/[...region]/page.jsx` with an `async` default export that awaits `params` and renders:

1. An `h1` with the text `Trail map`.
2. An `ol` with one `li` per item in `region`, showing the segment text (use the segment itself as the `key`).
3. A `p` with `Depth: ` followed by the number of segments, e.g. `Depth: 3`.
=== hint
`{region.map((part) => <li key={part}>{part}</li>)}` and `<p>Depth: {region.length}</p>`.
=== starter
import Link from "next/link";

export default function Home() {
  return (
    <main>
      <h1>Trailhead Guides</h1>
      <nav>
        <Link href="/trails/alps/switzerland/zermatt">Zermatt</Link>
        <Link href="/trails/rockies">The Rockies</Link>
      </nav>
    </main>
  );
}
=== solution
==> app/page.jsx <==
import Link from "next/link";

export default function Home() {
  return (
    <main>
      <h1>Trailhead Guides</h1>
      <nav>
        <Link href="/trails/alps/switzerland/zermatt">Zermatt</Link>
        <Link href="/trails/rockies">The Rockies</Link>
      </nav>
    </main>
  );
}

==> app/trails/[...region]/page.jsx <==
export default async function TrailsPage({ params }) {
  const { region } = await params;

  return (
    <main>
      <h1>Trail map</h1>
      <ol>
        {region.map((part) => (
          <li key={part}>{part}</li>
        ))}
      </ol>
      <p>Depth: {region.length}</p>
    </main>
  );
}
=== tests
expr | A deep URL shows one li per segment | (await $click("a[href='/trails/alps/switzerland/zermatt']"), $text("h1") === "Trail map" && $$("ol li").map((li) => li.textContent).join("/") === "alps/switzerland/zermatt")
expr | The depth is shown | (await $visit("/trails/alps/switzerland/zermatt"), $text("p") === "Depth: 3")
expr | A single segment also works | (await $visit("/trails/rockies"), $$("ol li").length === 1 && $text("p") === "Depth: 1")
expr | /trails on its own is still a 404 | (await $visit("/trails"), $text().includes("This page could not be found"))
