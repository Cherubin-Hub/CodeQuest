---
title: The Root Layout
kind: theory_practice
---
=== theory
So far every page repeated its own header. A **layout** fixes that: it is UI shared by many pages. The most important one is the **root layout**, `app/layout.jsx`, which wraps every page of your app.

A layout receives the current page as its `children` prop and decides where it goes:

```jsx
// app/layout.jsx
export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <header>Starlight Cinema</header>
        {children}
      </body>
    </html>
  );
}
```

The root layout is the only place that renders the `<html>` and `<body>` tags, so pages never include them. In a real Next.js project the root layout is **required** and must contain both tags. (CodeQuest's preview quietly adds a plain one when it's missing, which is why earlier lessons worked without it.)

When you move between pages, only `children` changes. The header stays where it is.
=== task
Skyline Weather has two pages. Create `app/layout.jsx` with a default export `RootLayout({ children })` that returns:

1. `<html lang="en">` containing `<body>`.
2. Inside the body, a `header` with a `p` that has `className="logo"` and the text `Skyline Weather`, followed by a `nav` with two links made with `Link`: `/` (text `Today`) and `/forecast` (text `Forecast`).
3. After the header, a `main` that renders `{children}`.
=== hint
Put `<main>{children}</main>` right after `</header>`, and import `Link` from `next/link` at the top.
=== starter
==> app/page.jsx <==
export default function TodayPage() {
  return (
    <section>
      <h1>Today</h1>
      <p>Sunny, 21°C</p>
    </section>
  );
}

==> app/forecast/page.jsx <==
export default function ForecastPage() {
  return (
    <section>
      <h1>7-Day Forecast</h1>
      <p>Rain arriving on Thursday.</p>
    </section>
  );
}
=== solution
==> app/layout.jsx <==
import Link from "next/link";

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <header>
          <p className="logo">Skyline Weather</p>
          <nav>
            <Link href="/">Today</Link>
            <Link href="/forecast">Forecast</Link>
          </nav>
        </header>
        <main>{children}</main>
      </body>
    </html>
  );
}

==> app/page.jsx <==
export default function TodayPage() {
  return (
    <section>
      <h1>Today</h1>
      <p>Sunny, 21°C</p>
    </section>
  );
}

==> app/forecast/page.jsx <==
export default function ForecastPage() {
  return (
    <section>
      <h1>7-Day Forecast</h1>
      <p>Rain arriving on Thursday.</p>
    </section>
  );
}
=== tests
expr | The header shows the logo on the home page | $text("header .logo") === "Skyline Weather"
expr | The page is rendered inside main | $text("main h1") === "Today" && !!$("header + main")
expr | The html tag has lang="en" | $html() && $html().lang === "en"
expr | The nav links to /forecast and the header stays | (await $click("header nav a[href='/forecast']"), $path() === "/forecast" && $text("main h1") === "7-Day Forecast" && $text("header .logo") === "Skyline Weather")
