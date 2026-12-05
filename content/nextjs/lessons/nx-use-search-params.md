---
title: Search Boxes with useSearchParams
kind: theory_practice
---
=== theory
Earlier you filtered a page with `searchParams` in a Server Component. Now let's build the other half: a **search box that writes to the URL** as you type. Keeping the search in the URL means visitors can bookmark or share it.

In a Client Component, `useSearchParams()` reads the current query string, and `router.replace()` swaps in a new URL without adding a history entry for every keystroke:

```jsx
// components/RecipeSearch.jsx
"use client";
import { useRouter, useSearchParams } from "next/navigation";

export default function RecipeSearch() {
  const router = useRouter();
  const searchParams = useSearchParams();

  function handleChange(e) {
    const term = e.target.value;
    router.replace(term ? `/?find=${encodeURIComponent(term)}` : "/");
  }

  return <input name="find" defaultValue={searchParams.get("find") ?? ""} onChange={handleChange} />;
}
```

`searchParams.get("find")` returns the value, or `null` when it's missing. `encodeURIComponent` keeps spaces and symbols safe in the URL.

When the URL changes, the server page re-renders with the new `searchParams`, so the filtering itself can stay on the server. Good to know: on pages that are prerendered, wrap a component that uses `useSearchParams` in `<Suspense>`.
=== task
Paws Haven lists its pets on the home page, and `app/page.jsx` already filters them by the `q` search param. Finish the search box in `components/PetSearch.jsx`:

1. Make it a Client Component that uses `useRouter` and `useSearchParams` from `next/navigation`.
2. The input (`name="q"`) shows the current `q` value as its `defaultValue` (or `""` when there is none).
3. On every change, call `router.replace` with `/?q=` plus the typed text (encoded with `encodeURIComponent`), or with `/` when the input is empty.
=== hint
In the change handler, read `e.target.value` and pass ``term ? `/?q=${encodeURIComponent(term)}` : "/"`` to `router.replace`. On the input, set `defaultValue={searchParams.get("q") ?? ""}`.
=== setup
==> lib/pets.js <==
export const pets = [
  { id: 1, name: "Biscuit", type: "dog" },
  { id: 2, name: "Luna", type: "cat" },
  { id: 3, name: "Pepper", type: "rabbit" },
  { id: 4, name: "Lulu", type: "cat" },
];

export async function findPets(query) {
  const q = query.trim().toLowerCase();
  return pets.filter((pet) => pet.name.toLowerCase().includes(q));
}
=== starter
==> components/PetSearch.jsx <==
// Make this a Client Component that keeps the search in the URL

export default function PetSearch() {
  return <input name="q" placeholder="Search pets" />;
}

==> app/page.jsx <==
import PetSearch from "@/components/PetSearch";
import { findPets } from "@/lib/pets";

export default async function Home({ searchParams }) {
  const { q = "" } = await searchParams;
  const results = await findPets(q);
  return (
    <main>
      <h1>Paws Haven</h1>
      <PetSearch />
      <ul>
        {results.map((pet) => (
          <li key={pet.id}>
            {pet.name} ({pet.type})
          </li>
        ))}
      </ul>
    </main>
  );
}
=== solution
==> components/PetSearch.jsx <==
"use client";
import { useRouter, useSearchParams } from "next/navigation";

export default function PetSearch() {
  const router = useRouter();
  const searchParams = useSearchParams();

  function handleChange(e) {
    const term = e.target.value;
    router.replace(term ? `/?q=${encodeURIComponent(term)}` : "/");
  }

  return (
    <input
      name="q"
      placeholder="Search pets"
      defaultValue={searchParams.get("q") ?? ""}
      onChange={handleChange}
    />
  );
}

==> app/page.jsx <==
import PetSearch from "@/components/PetSearch";
import { findPets } from "@/lib/pets";

export default async function Home({ searchParams }) {
  const { q = "" } = await searchParams;
  const results = await findPets(q);
  return (
    <main>
      <h1>Paws Haven</h1>
      <PetSearch />
      <ul>
        {results.map((pet) => (
          <li key={pet.id}>
            {pet.name} ({pet.type})
          </li>
        ))}
      </ul>
    </main>
  );
}
=== tests
expr | Typing lu changes the URL to /?q=lu | (await $type("input[name=q]", "lu"), $url() === "/?q=lu")
expr | Typing filters the list | (await $type("input[name=q]", "pep"), $$("li").length === 1 && $text("li") === "Pepper (rabbit)")
expr | Clearing the input goes back to / | (await $type("input[name=q]", "lu"), await $type("input[name=q]", ""), $url() === "/" && $$("li").length === 4)
expr | The input shows the q value from the URL | (await $visit("/?q=Biscuit"), $("input[name=q]").value === "Biscuit")
expr | PetSearch is a Client Component | $isClient("components/PetSearch.jsx")
