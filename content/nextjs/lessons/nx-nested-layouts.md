---
title: Nested Layouts
kind: theory_practice
---
=== theory
Any folder in `app` can have its own `layout.jsx`. It wraps the `page.jsx` in that folder **and every page below it**, and nothing else:

```text
app/
├── layout.jsx           wraps everything
├── page.jsx             /
└── shop/
    ├── layout.jsx       wraps only /shop/...
    ├── page.jsx         /shop
    └── mugs/page.jsx    /shop/mugs
```

Layouts nest like boxes: for `/shop/mugs` you get root layout → shop layout → page. A nested layout doesn't need `<html>` or `<body>`, because the root layout already has them:

```jsx
// app/shop/layout.jsx
export default function ShopLayout({ children }) {
  return (
    <div className="shop">
      <p>Free shipping over $50</p>
      {children}
    </div>
  );
}
```

Layouts also **persist**: when you move from `/shop` to `/shop/mugs`, the shop layout isn't rebuilt, only the page inside it changes. That keeps navigation fast.
=== task
Northside Sports Club wants a sidebar on its team pages only. Create `app/teams/layout.jsx` with a default export `TeamsLayout({ children })` that returns:

1. A `section` with `className="teams"`.
2. Inside it, an `aside` with an `h2` that says `Our Teams` and a `nav` with `Link`s to `/teams/football` (text `Football`) and `/teams/netball` (text `Netball`).
3. After the aside, a `div` that renders `{children}`.
=== hint
The layout goes in the same folder as `app/teams/page.jsx`. Remember `import Link from "next/link";`.
=== starter
==> app/layout.jsx <==
import Link from "next/link";

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <header>
          <Link href="/">Northside Sports Club</Link>
        </header>
        {children}
      </body>
    </html>
  );
}

==> app/page.jsx <==
import Link from "next/link";

export default function Home() {
  return (
    <main>
      <h1>Welcome to Northside</h1>
      <Link href="/teams">See our teams</Link>
    </main>
  );
}

==> app/teams/page.jsx <==
export default function TeamsPage() {
  return <h1>Pick a team</h1>;
}

==> app/teams/football/page.jsx <==
export default function FootballPage() {
  return <h1>Football</h1>;
}

==> app/teams/netball/page.jsx <==
export default function NetballPage() {
  return <h1>Netball</h1>;
}
=== solution
==> app/layout.jsx <==
import Link from "next/link";

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <header>
          <Link href="/">Northside Sports Club</Link>
        </header>
        {children}
      </body>
    </html>
  );
}

==> app/page.jsx <==
import Link from "next/link";

export default function Home() {
  return (
    <main>
      <h1>Welcome to Northside</h1>
      <Link href="/teams">See our teams</Link>
    </main>
  );
}

==> app/teams/layout.jsx <==
import Link from "next/link";

export default function TeamsLayout({ children }) {
  return (
    <section className="teams">
      <aside>
        <h2>Our Teams</h2>
        <nav>
          <Link href="/teams/football">Football</Link>
          <Link href="/teams/netball">Netball</Link>
        </nav>
      </aside>
      <div>{children}</div>
    </section>
  );
}

==> app/teams/page.jsx <==
export default function TeamsPage() {
  return <h1>Pick a team</h1>;
}

==> app/teams/football/page.jsx <==
export default function FootballPage() {
  return <h1>Football</h1>;
}

==> app/teams/netball/page.jsx <==
export default function NetballPage() {
  return <h1>Netball</h1>;
}
=== tests
expr | /teams shows the sidebar and the page | (await $visit("/teams"), $text("section.teams aside h2") === "Our Teams" && $text("section.teams aside + div h1") === "Pick a team")
expr | The sidebar links switch teams | (await $visit("/teams"), await $click("aside a[href='/teams/netball']"), $path() === "/teams/netball" && $text("h1") === "Netball" && !!$("aside"))
expr | Deeper pages are wrapped by both layouts | (await $visit("/teams/football"), !!$("header + section.teams") && $text("section.teams div h1") === "Football")
expr | The home page has no sidebar | !$("aside") && $text("h1") === "Welcome to Northside"
