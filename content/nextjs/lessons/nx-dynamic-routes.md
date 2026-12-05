---
title: Dynamic Routes
kind: theory_practice
---
=== theory
A shelter with 200 pets shouldn't need 200 folders. Wrap a folder name in **square brackets** and one page handles every value in that spot:

```text
app/pets/[slug]/page.jsx   →  /pets/biscuit, /pets/clover, ...
```

The page receives a `params` prop. In Next.js 16, `params` is a **Promise**, so make the component `async` and `await` it. The key matches the folder name:

```jsx
// app/pets/[slug]/page.jsx
import { getPet } from "@/lib/data";

export default async function PetPage({ params }) {
  const { slug } = await params;     // "/pets/biscuit" → "biscuit"
  const pet = await getPet(slug);
  return <h1>{pet.name}</h1>;
}
```

Pages are Server Components by default, so they can be `async` and load data before rendering. Here `lib/data.js` stands in for a database. Because any value fits the brackets, always plan for the case where nothing is found.
=== task
Finish the pet profile page in `app/pets/[slug]/page.jsx` for Paws Haven:

1. Make `PetPage` an `async` function and get `slug` with `await params`.
2. Load the pet with `await getPet(slug)` (already imported).
3. If no pet is found, return `<h1>Pet not found</h1>`.
4. Otherwise render an `h1` with the pet's `name` and a `p` like `Dog, 3 years old` (the `species`, a comma, then the `age`).
=== hint
`const { slug } = await params;` then `if (!pet) return <h1>Pet not found</h1>;` before the main `return`.
=== setup
==> lib/data.js <==
export const pets = [
  { slug: "biscuit", name: "Biscuit", species: "Dog", age: 3 },
  { slug: "clover", name: "Clover", species: "Rabbit", age: 1 },
  { slug: "pepper", name: "Pepper", species: "Cat", age: 7 },
];

export async function getPet(slug) {
  return pets.find((p) => p.slug === slug) ?? null;
}
=== starter
==> app/page.jsx <==
import Link from "next/link";
import { pets } from "@/lib/data";

export default function Home() {
  return (
    <main>
      <h1>Paws Haven</h1>
      <ul>
        {pets.map((pet) => (
          <li key={pet.slug}>
            <Link href={`/pets/${pet.slug}`}>{pet.name}</Link>
          </li>
        ))}
      </ul>
    </main>
  );
}

==> app/pets/[slug]/page.jsx <==
import { getPet } from "@/lib/data";

export default function PetPage({ params }) {
  // Read the slug, load the pet and show it
  return <h1>Pet profile</h1>;
}
=== solution
==> app/page.jsx <==
import Link from "next/link";
import { pets } from "@/lib/data";

export default function Home() {
  return (
    <main>
      <h1>Paws Haven</h1>
      <ul>
        {pets.map((pet) => (
          <li key={pet.slug}>
            <Link href={`/pets/${pet.slug}`}>{pet.name}</Link>
          </li>
        ))}
      </ul>
    </main>
  );
}

==> app/pets/[slug]/page.jsx <==
import { getPet } from "@/lib/data";

export default async function PetPage({ params }) {
  const { slug } = await params;
  const pet = await getPet(slug);

  if (!pet) return <h1>Pet not found</h1>;

  return (
    <main>
      <h1>{pet.name}</h1>
      <p>
        {pet.species}, {pet.age} years old
      </p>
    </main>
  );
}
=== tests
expr | /pets/biscuit shows Biscuit | (await $visit("/pets/biscuit"), $text("h1") === "Biscuit")
expr | The profile shows species and age | (await $visit("/pets/biscuit"), $text("p") === "Dog, 3 years old")
expr | Clicking a pet on the home page opens its profile | (await $click("a[href='/pets/pepper']"), $path() === "/pets/pepper" && $text("h1") === "Pepper" && $text("p") === "Cat, 7 years old")
expr | An unknown pet shows Pet not found | (await $visit("/pets/rex"), $text("h1") === "Pet not found")
code | The page awaits params | /await\s+params/
