---
title: Mastery Challenge
kind: mastery
---
=== theory
Time to put the whole chapter together! You'll build a coffee roaster's shop page where the server loads the coffees, small Client Components handle the clicks, and server-rendered tasting notes sit inside an interactive wrapper.

Remember the plan that keeps pages fast:

- Pages and data loading stay as **Server Components** (async, `[server]` logs).
- Interactivity lives in small `"use client"` leaves.
- Pass **plain data** (strings, numbers) as props, never functions.
- To put server content inside a Client Component, pass it as `children`.
=== task
Build the Ember & Bean shop:

1. `app/page.jsx` (Server Component): make it `async`, `await getCoffees()`, log `Loading coffees`, and render the `h1` `Ember & Bean Roasters` followed by one `<article key={coffee.id}>` per coffee containing:
   - an `h2` with the coffee's name,
   - `<BagCounter price={coffee.price} />`,
   - `<TastingNotes>` wrapping `<p className="notes">{coffee.notes}</p>`.
2. `components/BagCounter.jsx` (Client Component): a `qty` state starting at `0`. Render `<p className="qty">Bags: {qty}</p>`, `<p className="total">Total: ${qty * price}</p>` and `<button className="add">Add bag</button>` that adds 1.
3. `components/TastingNotes.jsx` (Client Component): an `open` state starting `false`, a `<button className="toggle">` reading `Show notes` / `Hide notes`, and `children` rendered only when open.
=== hint
Both component files start with `"use client";`. In the page, only `price` (a number) and JSX children cross into the Client Components.
=== setup
==> lib/coffees.js <==
const coffees = [
  { id: 1, name: "Highland Sunrise", price: 14, notes: "Honey, orange peel and black tea." },
  { id: 2, name: "Midnight Ember", price: 16, notes: "Dark chocolate, smoke and molasses." },
  { id: 3, name: "Rainforest Bloom", price: 15, notes: "Jasmine, peach and a bright finish." },
];

export async function getCoffees() {
  return coffees;
}
=== starter
==> app/page.jsx <==
import { getCoffees } from "@/lib/coffees";
import BagCounter from "@/components/BagCounter";
import TastingNotes from "@/components/TastingNotes";

export default function Home() {
  return (
    <main>
      <h1>Ember & Bean Roasters</h1>
      {/* One article per coffee */}
    </main>
  );
}

==> components/BagCounter.jsx <==
export default function BagCounter({ price }) {
  return <div>{/* qty, total and the Add bag button */}</div>;
}

==> components/TastingNotes.jsx <==
export default function TastingNotes({ children }) {
  return <div>{/* Show notes / Hide notes button and the children */}</div>;
}
=== solution
==> app/page.jsx <==
import { getCoffees } from "@/lib/coffees";
import BagCounter from "@/components/BagCounter";
import TastingNotes from "@/components/TastingNotes";

export default async function Home() {
  const coffees = await getCoffees();
  console.log("Loading coffees");

  return (
    <main>
      <h1>Ember & Bean Roasters</h1>
      {coffees.map((coffee) => (
        <article key={coffee.id}>
          <h2>{coffee.name}</h2>
          <BagCounter price={coffee.price} />
          <TastingNotes>
            <p className="notes">{coffee.notes}</p>
          </TastingNotes>
        </article>
      ))}
    </main>
  );
}

==> components/BagCounter.jsx <==
"use client";

import { useState } from "react";

export default function BagCounter({ price }) {
  const [qty, setQty] = useState(0);

  return (
    <div>
      <p className="qty">Bags: {qty}</p>
      <p className="total">Total: ${qty * price}</p>
      <button className="add" onClick={() => setQty(qty + 1)}>
        Add bag
      </button>
    </div>
  );
}

==> components/TastingNotes.jsx <==
"use client";

import { useState } from "react";

export default function TastingNotes({ children }) {
  const [open, setOpen] = useState(false);

  return (
    <div>
      <button className="toggle" onClick={() => setOpen(!open)}>
        {open ? "Hide notes" : "Show notes"}
      </button>
      {open && children}
    </div>
  );
}
=== tests
expr | The server renders one article per coffee | $$("article").length === 3 && $text("article h2") === "Highland Sunrise" && $logs().includes("[server] Loading coffees")
expr | Add bag updates only its own coffee | (await $click($$("button.add")[1]), await $click($$("button.add")[1]), $text($$(".qty")[1]) === "Bags: 2" && $text($$(".total")[1]) === "Total: $32" && $text($$(".qty")[0]) === "Bags: 0")
expr | Tasting notes start hidden and toggle open | $$(".notes").length === 0 && (await $click($$("button.toggle")[2]), $text(".notes") === "Jasmine, peach and a bright finish." && $text($$("button.toggle")[2]) === "Hide notes")
expr | Only the two small components use "use client" | $isClient("components/BagCounter.jsx") && $isClient("components/TastingNotes.jsx") && !$isClient("app/page.jsx")
