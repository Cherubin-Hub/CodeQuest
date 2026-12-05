---
title: Step 1: Catalog and Plant Pages
kind: theory_practice
xp: 15
---
=== theory
Welcome to your second project! Over four steps you'll build **Leafy Corner**, a small online plant shop with a catalog, a cart stored in a cookie, a live stock check and a protected checkout.

The plants live in the read-only `lib/plants.js`, with two async helpers: `getPlants()` and `getPlant(id)`. A root layout with the shop header is already there.

This first step is all routing and data: a home page that lists every plant with a `Link`, and a dynamic `app/plants/[id]/page.jsx` that awaits `params`, loads one plant, and calls `notFound()` when the id doesn't exist.
=== task
1. In `app/page.jsx`, await `getPlants()` and render `<ul className="catalog">` with one `<li>` per plant containing a `Link` to `/plants/{id}` whose text is the plant's `name`.
2. Create `app/plants/[id]/page.jsx`: await `params`, load the plant with `getPlant(id)` and call `notFound()` if it's `null`. Otherwise show the `name` in an `h1`, `<p className="price">${price}</p>` (for example `$28`) and `<p>Light: {light}</p>`.
=== hint
For the price, write a literal dollar sign before the expression: `<p className="price">${plant.price}</p>`.
=== setup
==> lib/plants.js <==
export const plants = [
  { id: "monstera", name: "Monstera", price: 28, light: "Bright, indirect", stock: 5 },
  { id: "snake-plant", name: "Snake Plant", price: 18, light: "Low to bright", stock: 0 },
  { id: "pilea", name: "Pilea", price: 12, light: "Bright, indirect", stock: 9 },
];

export async function getPlants() {
  return plants;
}

export async function getPlant(id) {
  return plants.find((plant) => plant.id === id) ?? null;
}
=== starter
==> app/layout.jsx <==
import Link from "next/link";

export const metadata = {
  title: "Leafy Corner",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <header>
          <Link href="/">Leafy Corner</Link>
        </header>
        {children}
      </body>
    </html>
  );
}

==> app/page.jsx <==
import Link from "next/link";
import { getPlants } from "@/lib/plants";

export default async function Home() {
  return (
    <main>
      <h1>Our Plants</h1>
      {/* List the plants here */}
    </main>
  );
}
=== solution
==> app/layout.jsx <==
import Link from "next/link";

export const metadata = {
  title: "Leafy Corner",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <header>
          <Link href="/">Leafy Corner</Link>
        </header>
        {children}
      </body>
    </html>
  );
}

==> app/page.jsx <==
import Link from "next/link";
import { getPlants } from "@/lib/plants";

export default async function Home() {
  const plants = await getPlants();
  return (
    <main>
      <h1>Our Plants</h1>
      <ul className="catalog">
        {plants.map((plant) => (
          <li key={plant.id}>
            <Link href={`/plants/${plant.id}`}>{plant.name}</Link>
          </li>
        ))}
      </ul>
    </main>
  );
}

==> app/plants/[id]/page.jsx <==
import { notFound } from "next/navigation";
import { getPlant } from "@/lib/plants";

export default async function PlantPage({ params }) {
  const { id } = await params;
  const plant = await getPlant(id);
  if (!plant) {
    notFound();
  }
  return (
    <main>
      <h1>{plant.name}</h1>
      <p className="price">${plant.price}</p>
      <p>Light: {plant.light}</p>
    </main>
  );
}
=== tests
expr | The catalog lists 3 plant links | $$("ul.catalog li a").length === 3
expr | Clicking Pilea opens /plants/pilea | (await $click("a[href='/plants/pilea']"), $path() === "/plants/pilea" && $text("h1") === "Pilea")
expr | The Monstera page shows the price $28 and its light | (await $visit("/plants/monstera"), $text(".price") === "$28" && $text().includes("Light: Bright, indirect"))
expr | An unknown plant shows the 404 page | (await $visit("/plants/cactus"), $text().includes("This page could not be found"))
code | The plant page awaits params | /await\s+params/
