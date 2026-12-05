---
title: Recap: Layouts and Metadata
kind: mastery
---
=== theory
Quick recap of this chapter:

- `app/layout.jsx` is the **root layout**: it renders `<html>` and `<body>` and wraps every page through `children`.
- A `layout.jsx` in any folder wraps only the pages in that folder and below.
- `export const metadata` sets titles and descriptions. A `title.template` in the root layout brands child pages.
- `generateMetadata({ params })` builds metadata for dynamic pages.
- `notFound()` shows the nearest `not-found.jsx` with a 404 status.
=== task
Velvet Tea House has its pages, but no layouts, metadata or 404 page yet.

1. Create `app/layout.jsx`: `<html lang="en">` and `<body>` with a `header` containing `Link`s to `/` (text `Velvet Tea House`) and `/teas` (text `Our Teas`), then `{children}`. Export `metadata` with `title: { template: "%s | Velvet Tea", default: "Velvet Tea House" }`.
2. Create `app/teas/layout.jsx`: a `div` containing `<p className="note">All teas are loose leaf.</p>` followed by `{children}`.
3. In `app/teas/page.jsx`, export `metadata` with `title: "All Teas"`.
4. In `app/teas/[slug]/page.jsx`, add `generateMetadata` that returns the tea's `name` as `title` (or `{ title: "Tea not found" }` when missing), and call `notFound()` in the page when the tea is missing.
5. Create `app/not-found.jsx` with an `h1` that says `Nothing brewing here`.
=== hint
`notFound` comes from `next/navigation`. The root layout is the only file with `<html>` and `<body>`.
=== setup
==> lib/data.js <==
const teas = [
  { slug: "sencha", name: "Sencha", origin: "Japan" },
  { slug: "darjeeling", name: "Darjeeling", origin: "India" },
  { slug: "rooibos", name: "Rooibos", origin: "South Africa" },
];

export async function getTeas() {
  return teas;
}

export async function getTea(slug) {
  return teas.find((t) => t.slug === slug) ?? null;
}
=== starter
==> app/page.jsx <==
export default function Home() {
  return (
    <main>
      <h1>Welcome to Velvet Tea House</h1>
      <p>Pull up a chair and pour yourself a cup.</p>
    </main>
  );
}

==> app/teas/page.jsx <==
import Link from "next/link";
import { getTeas } from "@/lib/data";

export default async function TeasPage() {
  const teas = await getTeas();

  return (
    <main>
      <h1>Our Teas</h1>
      <ul>
        {teas.map((tea) => (
          <li key={tea.slug}>
            <Link href={`/teas/${tea.slug}`}>{tea.name}</Link>
          </li>
        ))}
      </ul>
    </main>
  );
}

==> app/teas/[slug]/page.jsx <==
import { getTea } from "@/lib/data";

export default async function TeaPage({ params }) {
  const { slug } = await params;
  const tea = await getTea(slug);

  return (
    <main>
      <h1>{tea.name}</h1>
      <p>Grown in {tea.origin}.</p>
    </main>
  );
}
=== solution
==> app/layout.jsx <==
import Link from "next/link";

export const metadata = {
  title: {
    template: "%s | Velvet Tea",
    default: "Velvet Tea House",
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <header>
          <Link href="/">Velvet Tea House</Link>
          <Link href="/teas">Our Teas</Link>
        </header>
        {children}
      </body>
    </html>
  );
}

==> app/not-found.jsx <==
export default function NotFound() {
  return <h1>Nothing brewing here</h1>;
}

==> app/page.jsx <==
export default function Home() {
  return (
    <main>
      <h1>Welcome to Velvet Tea House</h1>
      <p>Pull up a chair and pour yourself a cup.</p>
    </main>
  );
}

==> app/teas/layout.jsx <==
export default function TeasLayout({ children }) {
  return (
    <div>
      <p className="note">All teas are loose leaf.</p>
      {children}
    </div>
  );
}

==> app/teas/page.jsx <==
import Link from "next/link";
import { getTeas } from "@/lib/data";

export const metadata = {
  title: "All Teas",
};

export default async function TeasPage() {
  const teas = await getTeas();

  return (
    <main>
      <h1>Our Teas</h1>
      <ul>
        {teas.map((tea) => (
          <li key={tea.slug}>
            <Link href={`/teas/${tea.slug}`}>{tea.name}</Link>
          </li>
        ))}
      </ul>
    </main>
  );
}

==> app/teas/[slug]/page.jsx <==
import { notFound } from "next/navigation";
import { getTea } from "@/lib/data";

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const tea = await getTea(slug);

  if (!tea) return { title: "Tea not found" };

  return { title: tea.name };
}

export default async function TeaPage({ params }) {
  const { slug } = await params;
  const tea = await getTea(slug);

  if (!tea) notFound();

  return (
    <main>
      <h1>{tea.name}</h1>
      <p>Grown in {tea.origin}.</p>
    </main>
  );
}
=== tests
expr | The root layout sets lang, header and default title | $html() && $html().lang === "en" && !!$("header a[href='/teas']") && $meta().title === "Velvet Tea House" && !$(".note")
expr | /teas is wrapped by the teas layout and has a title | (await $click("header a[href='/teas']"), $path() === "/teas" && $text(".note") === "All teas are loose leaf." && $meta().title === "All Teas | Velvet Tea")
expr | A tea page gets its name as title | (await $visit("/teas"), await $click("a[href='/teas/sencha']"), $text("h1") === "Sencha" && $meta().title === "Sencha | Velvet Tea")
expr | An unknown tea shows the 404 page inside the root layout | (await $visit("/teas/espresso"), $text("h1") === "Nothing brewing here" && !!$("header"))
code | The tea page calls notFound() | /notFound\(\)/
