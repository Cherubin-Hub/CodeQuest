---
title: Not Found Pages
kind: theory_practice
---
=== theory
When a dynamic page can't find its item, returning a little "not found" heading works, but the browser still gets a normal success response. Next.js has a better tool: call **`notFound()`** from `next/navigation`.

```jsx
// app/books/[id]/page.jsx
import { notFound } from "next/navigation";
import { getBook } from "@/lib/data";

export default async function BookPage({ params }) {
  const { id } = await params;
  const book = await getBook(id);
  if (!book) notFound();     // stops here
  return <h1>{book.title}</h1>;
}
```

`notFound()` throws, so nothing after it runs. Next.js sends a **404** status and shows the nearest **`not-found.jsx`** file:

```jsx
// app/not-found.jsx
export default function NotFound() {
  return <h1>That page wandered off</h1>;
}
```

The root `app/not-found.jsx` also handles URLs that match no route at all. It renders inside your root layout, so the header stays visible. Without one, Next.js shows its plain default 404 page.
=== task
Tidepool Aquarium needs a friendly 404 page.

1. In `app/animals/[slug]/page.jsx`, import `notFound` from `next/navigation` and call `notFound()` when no animal is found (instead of returning the `Animal not found` heading).
2. Create `app/not-found.jsx` with a default export `NotFound` that renders an `h1` with `Lost at sea`, a `p` with `We could not find that page.`, and a `Link` to `/` with the text `Back to the aquarium`.
=== hint
Replace the `return <h1>Animal not found</h1>;` line with `notFound();`.
=== setup
==> lib/data.js <==
const animals = [
  { slug: "octopus", name: "Giant Pacific Octopus", tank: "Kelp Forest" },
  { slug: "seahorse", name: "Lined Seahorse", tank: "Seagrass Meadow" },
  { slug: "ray", name: "Cownose Ray", tank: "Open Ocean" },
];

export async function getAnimals() {
  return animals;
}

export async function getAnimal(slug) {
  return animals.find((a) => a.slug === slug) ?? null;
}
=== starter
==> app/animals/[slug]/page.jsx <==
import { getAnimal } from "@/lib/data";

export default async function AnimalPage({ params }) {
  const { slug } = await params;
  const animal = await getAnimal(slug);

  if (!animal) return <h1>Animal not found</h1>;

  return (
    <article>
      <h1>{animal.name}</h1>
      <p>Find it in the {animal.tank} tank.</p>
    </article>
  );
}

==> app/layout.jsx <==
import Link from "next/link";

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <header>
          <Link href="/">Tidepool Aquarium</Link>
        </header>
        <main>{children}</main>
      </body>
    </html>
  );
}

==> app/page.jsx <==
import Link from "next/link";
import { getAnimals } from "@/lib/data";

export default async function Home() {
  const animals = await getAnimals();

  return (
    <>
      <h1>Meet the animals</h1>
      <ul>
        {animals.map((a) => (
          <li key={a.slug}>
            <Link href={`/animals/${a.slug}`}>{a.name}</Link>
          </li>
        ))}
      </ul>
    </>
  );
}
=== solution
==> app/animals/[slug]/page.jsx <==
import { notFound } from "next/navigation";
import { getAnimal } from "@/lib/data";

export default async function AnimalPage({ params }) {
  const { slug } = await params;
  const animal = await getAnimal(slug);

  if (!animal) notFound();

  return (
    <article>
      <h1>{animal.name}</h1>
      <p>Find it in the {animal.tank} tank.</p>
    </article>
  );
}

==> app/not-found.jsx <==
import Link from "next/link";

export default function NotFound() {
  return (
    <div>
      <h1>Lost at sea</h1>
      <p>We could not find that page.</p>
      <Link href="/">Back to the aquarium</Link>
    </div>
  );
}

==> app/layout.jsx <==
import Link from "next/link";

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <header>
          <Link href="/">Tidepool Aquarium</Link>
        </header>
        <main>{children}</main>
      </body>
    </html>
  );
}

==> app/page.jsx <==
import Link from "next/link";
import { getAnimals } from "@/lib/data";

export default async function Home() {
  const animals = await getAnimals();

  return (
    <>
      <h1>Meet the animals</h1>
      <ul>
        {animals.map((a) => (
          <li key={a.slug}>
            <Link href={`/animals/${a.slug}`}>{a.name}</Link>
          </li>
        ))}
      </ul>
    </>
  );
}
=== tests
expr | An unknown animal shows the custom 404 page | (await $visit("/animals/kraken"), $text("main h1") === "Lost at sea" && $text("main p") === "We could not find that page.")
expr | The 404 page links back home | (await $visit("/animals/kraken"), await $click("main a[href='/']"), $path() === "/" && $text("h1") === "Meet the animals")
expr | Unmatched URLs use it too | (await $visit("/gift-shop/opening-times"), $text("main h1") === "Lost at sea" && $text("header") === "Tidepool Aquarium")
expr | Known animals still work | (await $visit("/animals/octopus"), $text("h1") === "Giant Pacific Octopus")
code | The page calls notFound() | /notFound\(\)/
