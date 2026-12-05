---
title: Dynamic Metadata
kind: theory_practice
---
=== theory
A fixed `metadata` object can't know which item a dynamic page is showing. For that, export an async **`generateMetadata`** function instead. It gets the same `params` Promise as the page and returns a metadata object:

```jsx
// app/boats/[slug]/page.jsx
import { getBoat } from "@/lib/data";

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const boat = await getBoat(slug);
  if (!boat) return { title: "Boat not found" };
  return { title: boat.name, description: boat.summary };
}

export default async function BoatPage({ params }) {
  // ...the page loads the same boat
}
```

The title template from your root layout still applies, so `Sea Breeze` becomes `Sea Breeze | Harbour Hire`.

Yes, the boat is loaded twice: once for the metadata and once for the page. With real data you'd wrap the loader in React's `cache()` so the work happens only once per request. A file exports either `metadata` or `generateMetadata`, never both.
=== task
Station Kepler shows a page for each module, but every tab just says `Station Kepler`. In `app/modules/[slug]/page.jsx`, add an exported `async` function `generateMetadata({ params })` that:

1. Awaits `params` and loads the module with `await getModule(slug)`.
2. Returns `{ title: "Unknown module" }` when no module is found.
3. Otherwise returns `title` set to the module's `name` and `description` set to its `summary`.
=== hint
Copy the first two lines of `ModulePage` into `generateMetadata`, then return an object instead of JSX.
=== setup
==> lib/data.js <==
const modules = [
  { slug: "hydroponics", name: "Hydroponics Bay", crew: 4, summary: "Where the station grows its lettuce and tomatoes." },
  { slug: "observatory", name: "Observatory Dome", crew: 2, summary: "A glass dome with the best view of Earth." },
  { slug: "dock", name: "Docking Ring", crew: 6, summary: "Supply ships arrive here every 30 days." },
];

export async function getModules() {
  return modules;
}

export async function getModule(slug) {
  return modules.find((m) => m.slug === slug) ?? null;
}
=== starter
==> app/modules/[slug]/page.jsx <==
import { getModule } from "@/lib/data";

// Add generateMetadata here

export default async function ModulePage({ params }) {
  const { slug } = await params;
  const mod = await getModule(slug);

  if (!mod) return <h1>Unknown module</h1>;

  return (
    <article>
      <h1>{mod.name}</h1>
      <p>{mod.summary}</p>
      <p>Crew on duty: {mod.crew}</p>
    </article>
  );
}

==> app/layout.jsx <==
import Link from "next/link";

export const metadata = {
  title: {
    template: "%s | Station Kepler",
    default: "Station Kepler",
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <header>
          <Link href="/">Station Kepler</Link>
        </header>
        {children}
      </body>
    </html>
  );
}

==> app/page.jsx <==
import Link from "next/link";
import { getModules } from "@/lib/data";

export default async function Home() {
  const modules = await getModules();

  return (
    <main>
      <h1>Station modules</h1>
      <ul>
        {modules.map((m) => (
          <li key={m.slug}>
            <Link href={`/modules/${m.slug}`}>{m.name}</Link>
          </li>
        ))}
      </ul>
    </main>
  );
}
=== solution
==> app/modules/[slug]/page.jsx <==
import { getModule } from "@/lib/data";

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const mod = await getModule(slug);

  if (!mod) return { title: "Unknown module" };

  return {
    title: mod.name,
    description: mod.summary,
  };
}

export default async function ModulePage({ params }) {
  const { slug } = await params;
  const mod = await getModule(slug);

  if (!mod) return <h1>Unknown module</h1>;

  return (
    <article>
      <h1>{mod.name}</h1>
      <p>{mod.summary}</p>
      <p>Crew on duty: {mod.crew}</p>
    </article>
  );
}

==> app/layout.jsx <==
import Link from "next/link";

export const metadata = {
  title: {
    template: "%s | Station Kepler",
    default: "Station Kepler",
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <header>
          <Link href="/">Station Kepler</Link>
        </header>
        {children}
      </body>
    </html>
  );
}

==> app/page.jsx <==
import Link from "next/link";
import { getModules } from "@/lib/data";

export default async function Home() {
  const modules = await getModules();

  return (
    <main>
      <h1>Station modules</h1>
      <ul>
        {modules.map((m) => (
          <li key={m.slug}>
            <Link href={`/modules/${m.slug}`}>{m.name}</Link>
          </li>
        ))}
      </ul>
    </main>
  );
}
=== tests
expr | A module page gets its own title | (await $visit("/modules/hydroponics"), $meta().title === "Hydroponics Bay | Station Kepler")
expr | The description comes from the summary | (await $visit("/modules/hydroponics"), $meta().description === "Where the station grows its lettuce and tomatoes.")
expr | The title follows navigation | (await $click("a[href='/modules/observatory']"), $meta().title === "Observatory Dome | Station Kepler")
expr | An unknown module gets a fallback title | (await $visit("/modules/kitchen"), $meta().title === "Unknown module | Station Kepler")
code | generateMetadata is an exported async function | /export\s+async\s+function\s+generateMetadata/
