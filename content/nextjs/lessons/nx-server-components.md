---
title: Server Components
kind: theory_practice
---
=== theory
Every component you have written in `app/` so far was a **Server Component**. That is the default in the App Router: unless a file says otherwise, its components run **on the server**, and only the finished HTML travels to the browser. Their code never ships in the JavaScript bundle.

Because they run on the server, Server Components can be `async` and simply `await` their data, straight from a database, a file or (here) a module:

```jsx
// app/page.jsx
import { getMenu } from "@/lib/menu";

export default async function Home() {
  const dishes = await getMenu();
  console.log("Menu has", dishes.length, "dishes");
  return <p>{dishes.length} dishes tonight</p>;
}
```

A `console.log` in a Server Component prints in the **terminal** running `next dev`, not in the browser console. CodeQuest shows it in the Console tab with a `[server]` prefix so you can tell the two apart.

The trade-off: no `useState`, no effects and no `onClick` here. Those need the browser, which is the next lesson.
=== task
The space station Kepler needs a crew page. In `app/page.jsx`:

1. Make `Home` an `async` function and get the crew with `const crew = await getCrew();` (already imported from `@/lib/station`).
2. Log `Loading crew list` with `console.log`.
3. Below the `h1`, render a `ul` with one `li` per crew member (use `member.id` as the key). Each `li` reads `name (role)`, for example `Ada Okafor (Commander)`.
=== hint
`export default async function Home() { const crew = await getCrew(); ... }` then `crew.map((member) => <li key={member.id}>{member.name} ({member.role})</li>)`.
=== setup
==> lib/station.js <==
const crew = [
  { id: 1, name: "Ada Okafor", role: "Commander" },
  { id: 2, name: "Luis Moreno", role: "Engineer" },
  { id: 3, name: "Mei Tanaka", role: "Botanist" },
  { id: 4, name: "Sam Reyes", role: "Medic" },
];

export async function getCrew() {
  return crew;
}
=== starter
import { getCrew } from "@/lib/station";

export default function Home() {
  // Load the crew here

  return (
    <main>
      <h1>Orbital Station Kepler</h1>
      {/* Render the crew list here */}
    </main>
  );
}
=== solution
import { getCrew } from "@/lib/station";

export default async function Home() {
  const crew = await getCrew();
  console.log("Loading crew list");

  return (
    <main>
      <h1>Orbital Station Kepler</h1>
      <ul>
        {crew.map((member) => (
          <li key={member.id}>
            {member.name} ({member.role})
          </li>
        ))}
      </ul>
    </main>
  );
}
=== tests
expr | The page lists all 4 crew members | $$("ul li").length === 4
expr | Each item reads name (role) | $text("li:first-child") === "Ada Okafor (Commander)" && $text("li:last-child") === "Sam Reyes (Medic)"
expr | The log is printed on the server | $logs().includes("[server] Loading crew list")
code | The page awaits getCrew() | /await\s+getCrew\(\)/
expr | The heading is still there | $text("h1") === "Orbital Station Kepler"
