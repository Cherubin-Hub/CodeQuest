---
title: Recap: Fetching Data
kind: mastery
---
=== theory
You can now load data the App Router way:

- Async Server Component pages simply `await` their data.
- `searchParams` (a Promise) turns the query string into filters, and Links with `?key=value` change them.
- `loading.jsx` appears instantly while a slow page loads.
- `error.jsx` (a Client Component) catches failures and offers `reset`.
- `Promise.all` runs independent requests side by side.

Let's combine the main pieces in one bakery page.
=== task
Build the Crumb & Co. bakery menu:

1. `app/page.jsx`: await `searchParams` and read `category`. Load both pieces of data at once with `const [bakery, breads] = await Promise.all([getBakery(), getBreads(category)]);`.
2. Render an `h1` with `bakery.name`, then a `nav` with Links `All` → `/`, `Sourdough` → `/?category=sourdough` and `Sweet` → `/?category=sweet`, then a `ul` with one `li` per bread showing its `name`.
3. Create `app/loading.jsx` rendering `<p className="loading">Warming up the ovens...</p>`.
=== hint
`getBreads(undefined)` returns every bread, so you can pass `category` straight through.
=== setup
==> lib/bakery.js <==
const breads = [
  { id: 1, name: "Country Sourdough", category: "sourdough" },
  { id: 2, name: "Rye Sourdough", category: "sourdough" },
  { id: 3, name: "Cinnamon Knot", category: "sweet" },
  { id: 4, name: "Cardamom Bun", category: "sweet" },
  { id: 5, name: "Seeded Baguette", category: "classic" },
];

function wait(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function getBakery() {
  await wait(150);
  return { name: "Crumb & Co.", opens: "7:00" };
}

export async function getBreads(category) {
  await wait(150);
  return category ? breads.filter((bread) => bread.category === category) : breads;
}
=== starter
import Link from "next/link";
import { getBakery, getBreads } from "@/lib/bakery";

export default async function Home() {
  const bakery = await getBakery();
  // Read the category and load the breads (in parallel with the bakery)

  return (
    <main>
      <h1>{bakery.name}</h1>
      {/* nav with All, Sourdough and Sweet links, then the bread list */}
    </main>
  );
}
=== solution
==> app/page.jsx <==
import Link from "next/link";
import { getBakery, getBreads } from "@/lib/bakery";

export default async function Home({ searchParams }) {
  const { category } = await searchParams;
  const [bakery, breads] = await Promise.all([getBakery(), getBreads(category)]);

  return (
    <main>
      <h1>{bakery.name}</h1>
      <nav>
        <Link href="/">All</Link>
        <Link href="/?category=sourdough">Sourdough</Link>
        <Link href="/?category=sweet">Sweet</Link>
      </nav>
      <ul>
        {breads.map((bread) => (
          <li key={bread.id}>{bread.name}</li>
        ))}
      </ul>
    </main>
  );
}

==> app/loading.jsx <==
export default function Loading() {
  return <p className="loading">Warming up the ovens...</p>;
}
=== tests
expr | The menu shows the bakery name and all 5 breads | $text("h1") === "Crumb & Co." && $$("li").length === 5
expr | The Sweet link filters the breads | (await $click("nav a[href='/?category=sweet']"), $url() === "/?category=sweet" && $$("li").length === 2 && $text("li") === "Cinnamon Knot")
expr | The loading message shows while the menu loads | ($visit("/?category=sourdough"), await $wait(90), $text(".loading") === "Warming up the ovens...")
code | Both calls run in parallel with Promise.all | /Promise\.all\(/
code | The page awaits searchParams | /await\s+searchParams/
