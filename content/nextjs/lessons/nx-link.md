---
title: Linking Pages
kind: theory_practice
---
=== theory
To move between your own pages, use the **`Link`** component from `next/link` instead of a plain `<a>` tag:

```jsx
// components/Menu.jsx
import Link from "next/link";

export default function Menu() {
  return (
    <nav>
      <Link href="/">Home</Link>
      <Link href="/flavours">Flavours</Link>
    </nav>
  );
}
```

`Link` still renders an `<a>` in the HTML, so it looks the same and works with the keyboard. The difference is what happens on click:

| | Plain `<a>` | `<Link>` |
|---|---|---|
| Loads a whole new document | Yes | No |
| Swaps only the page content | No | Yes |
| Prefetches the next page (production) | No | Yes |

That makes moving around feel instant. Keep plain `<a>` for links to other websites; `Link` is for routes inside your app.
=== task
Ember & Oak Coffee has three pages that all use the `NavBar` component, but its links are plain `<a>` tags and one is missing.

In `components/NavBar.jsx`:

1. Import `Link` from `next/link`.
2. Replace both `<a>` tags with `<Link>`.
3. Add a third link to `/brew-guides` with the text `Brew Guides`.

There should be no plain `<a>` tags left.
=== hint
`<Link href="/beans">Beans</Link>` looks just like an `<a>`, but needs `import Link from "next/link";` at the top.
=== starter
==> components/NavBar.jsx <==
export default function NavBar() {
  return (
    <nav>
      <a href="/">Home</a>
      <a href="/beans">Beans</a>
    </nav>
  );
}

==> app/page.jsx <==
import NavBar from "@/components/NavBar";

export default function Home() {
  return (
    <main>
      <NavBar />
      <h1>Ember & Oak Coffee</h1>
      <p>Small-batch roasts, delivered weekly.</p>
    </main>
  );
}

==> app/beans/page.jsx <==
import NavBar from "@/components/NavBar";

export default function BeansPage() {
  return (
    <main>
      <NavBar />
      <h1>Our Beans</h1>
      <p>Ethiopia, Colombia and Guatemala.</p>
    </main>
  );
}

==> app/brew-guides/page.jsx <==
import NavBar from "@/components/NavBar";

export default function BrewGuidesPage() {
  return (
    <main>
      <NavBar />
      <h1>Brew Guides</h1>
      <p>Pour-over, French press and AeroPress.</p>
    </main>
  );
}
=== solution
==> components/NavBar.jsx <==
import Link from "next/link";

export default function NavBar() {
  return (
    <nav>
      <Link href="/">Home</Link>
      <Link href="/beans">Beans</Link>
      <Link href="/brew-guides">Brew Guides</Link>
    </nav>
  );
}

==> app/page.jsx <==
import NavBar from "@/components/NavBar";

export default function Home() {
  return (
    <main>
      <NavBar />
      <h1>Ember & Oak Coffee</h1>
      <p>Small-batch roasts, delivered weekly.</p>
    </main>
  );
}

==> app/beans/page.jsx <==
import NavBar from "@/components/NavBar";

export default function BeansPage() {
  return (
    <main>
      <NavBar />
      <h1>Our Beans</h1>
      <p>Ethiopia, Colombia and Guatemala.</p>
    </main>
  );
}

==> app/brew-guides/page.jsx <==
import NavBar from "@/components/NavBar";

export default function BrewGuidesPage() {
  return (
    <main>
      <NavBar />
      <h1>Brew Guides</h1>
      <p>Pour-over, French press and AeroPress.</p>
    </main>
  );
}
=== tests
expr | Clicking Beans opens /beans | (await $click("nav a[href='/beans']"), $path() === "/beans" && $text("h1") === "Our Beans")
expr | The nav has a Brew Guides link that works | (await $click("nav a[href='/brew-guides']"), $path() === "/brew-guides" && $text("h1") === "Brew Guides")
expr | Home links back to / | (await $visit("/beans"), await $click("nav a[href='/']"), $path() === "/" && $text("h1") === "Ember & Oak Coffee")
code | Link is imported from next/link | /import\s+Link\s+from\s+["']next\/link["']/
nocode | No plain <a> tags are left | /<a[\s>]/
