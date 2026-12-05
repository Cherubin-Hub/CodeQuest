---
title: Dynamic Route Handlers
kind: theory_practice
---
=== theory
Square-bracket folders work for route handlers too. A handler in `app/api/stations/[code]/route.js` answers `/api/stations/a1`, `/api/stations/b7`, and so on.

The value from the URL arrives in the handler's **second argument**, as a `params` Promise, exactly like in pages. Await it before you use it:

```js
// app/api/stations/[code]/route.js
import { NextResponse } from "next/server";
import { stations } from "@/lib/stations";

export async function GET(request, { params }) {
  const { code } = await params;
  const station = stations.find((s) => s.code === code);
  if (!station) {
    return NextResponse.json({ error: "No such station" }, { status: 404 });
  }
  return NextResponse.json(station);
}
```

When nothing matches, answer with **404 Not Found** and a small error object. Callers can then check `response.status` instead of guessing why the data is empty.

The list endpoint (`app/api/stations/route.js`) and the detail endpoint (`app/api/stations/[code]/route.js`) live side by side, each in its own folder. A request for `/api/stations` hits the first, while `/api/stations/a1` hits the second.
=== task
The hiking club already has `GET /api/trails` for the whole list. Add a detail endpoint:

1. Create `app/api/trails/[id]/route.js`.
2. Export `GET(request, { params })` that awaits `params` to get `id`.
3. Find the trail in `trails` (from `@/lib/trails`) whose `id` matches.
4. Return the trail as JSON, or `{ error: "Trail not found" }` with status **404** when there is none.
=== hint
Start with `const { id } = await params;` and use `trails.find((t) => t.id === id)`.
=== setup
==> lib/trails.js <==
export const trails = [
  { id: "ridge-loop", name: "Ridge Loop", km: 11, level: "hard" },
  { id: "lake-walk", name: "Lake Walk", km: 4, level: "easy" },
  { id: "pine-path", name: "Pine Path", km: 7, level: "medium" },
];
=== starter
==> app/page.jsx <==
export default function Home() {
  return (
    <main>
      <h1>Summit Hiking Club</h1>
      <p>Trail data lives under /api/trails.</p>
    </main>
  );
}

==> app/api/trails/route.js <==
import { NextResponse } from "next/server";
import { trails } from "@/lib/trails";

export async function GET() {
  return NextResponse.json(trails);
}
=== solution
==> app/page.jsx <==
export default function Home() {
  return (
    <main>
      <h1>Summit Hiking Club</h1>
      <p>Trail data lives under /api/trails.</p>
    </main>
  );
}

==> app/api/trails/route.js <==
import { NextResponse } from "next/server";
import { trails } from "@/lib/trails";

export async function GET() {
  return NextResponse.json(trails);
}

==> app/api/trails/[id]/route.js <==
import { NextResponse } from "next/server";
import { trails } from "@/lib/trails";

export async function GET(request, { params }) {
  const { id } = await params;
  const trail = trails.find((t) => t.id === id);
  if (!trail) {
    return NextResponse.json({ error: "Trail not found" }, { status: 404 });
  }
  return NextResponse.json(trail);
}
=== tests
expr | /api/trails/ridge-loop returns the Ridge Loop | ((r) => r.status === 200 && r.json?.name === "Ridge Loop")(await $fetch("/api/trails/ridge-loop"))
expr | /api/trails/lake-walk returns a 4 km trail | (await $fetch("/api/trails/lake-walk")).json?.km === 4
expr | An unknown trail gets status 404 with an error | ((r) => r.status === 404 && r.json?.error === "Trail not found")(await $fetch("/api/trails/volcano"))
expr | The list endpoint still returns 3 trails | (await $fetch("/api/trails")).json?.length === 3
code | The handler awaits params | /await\s+(ctx\.|context\.)?params/
