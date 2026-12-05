---
title: Receiving Data with POST
kind: theory_practice
---
=== theory
A `GET` handler hands data out. To **receive** data, export a `POST` function from the same `route.js`. Its first argument is the incoming `request`, and `await request.json()` reads the JSON body the caller sent.

Never trust that body. Check it first, and answer with a fitting **status code**: `400 Bad Request` when the data is wrong, `201 Created` when something new was stored. `NextResponse.json` takes the status as a second argument:

```js
// app/api/orders/route.js
import { NextResponse } from "next/server";
import { orders } from "@/lib/orders";

export async function POST(request) {
  const body = await request.json();
  if (!body.cake) {
    return NextResponse.json({ error: "Pick a cake" }, { status: 400 });
  }
  const order = { id: orders.length + 1, cake: body.cake };
  orders.push(order);
  return NextResponse.json(order, { status: 201 });
}
```

Notice the early `return` for bad data: the code below it only runs when the body passed the check.
=== task
Readers of the Oakleaf Library can suggest new books. `GET` already lists the suggestions from `lib/library.js`. In `app/api/suggestions/route.js`, add an async `POST(request)` handler that:

1. Reads the body with `await request.json()`.
2. If `title` is missing or only spaces, returns `{ error: "Title is required" }` with status **400**.
3. Otherwise creates `{ id: suggestions.length + 1, title }` (with the title trimmed), pushes it into `suggestions`, and returns it with status **201**.
=== hint
Use `const title = (body.title || "").trim();` and then `if (!title) { return NextResponse.json({ error: "Title is required" }, { status: 400 }); }`.
=== setup
==> lib/library.js <==
export const suggestions = [
  { id: 1, title: "The Hobbit" },
  { id: 2, title: "Matilda" },
];
=== starter
==> app/page.jsx <==
export default function Home() {
  return (
    <main>
      <h1>Oakleaf Library</h1>
      <p>Send book ideas to /api/suggestions.</p>
    </main>
  );
}

==> app/api/suggestions/route.js <==
import { NextResponse } from "next/server";
import { suggestions } from "@/lib/library";

export async function GET() {
  return NextResponse.json(suggestions);
}

// Add the POST handler here
=== solution
==> app/page.jsx <==
export default function Home() {
  return (
    <main>
      <h1>Oakleaf Library</h1>
      <p>Send book ideas to /api/suggestions.</p>
    </main>
  );
}

==> app/api/suggestions/route.js <==
import { NextResponse } from "next/server";
import { suggestions } from "@/lib/library";

export async function GET() {
  return NextResponse.json(suggestions);
}

export async function POST(request) {
  const body = await request.json();
  const title = (body.title || "").trim();
  if (!title) {
    return NextResponse.json({ error: "Title is required" }, { status: 400 });
  }
  const suggestion = { id: suggestions.length + 1, title };
  suggestions.push(suggestion);
  return NextResponse.json(suggestion, { status: 201 });
}
=== tests
expr | A valid suggestion answers with status 201 | (await $fetch("/api/suggestions", { method: "POST", body: JSON.stringify({ title: "Dune" }) })).status === 201
expr | The new suggestion comes back with id 3 and the trimmed title | ((r) => r.json?.id === 3 && r.json?.title === "Dune")(await $fetch("/api/suggestions", { method: "POST", body: JSON.stringify({ title: "  Dune " }) }))
expr | After a POST, GET lists 3 suggestions | (await $fetch("/api/suggestions", { method: "POST", body: JSON.stringify({ title: "Dune" }) }), (await $fetch("/api/suggestions")).json?.length === 3)
expr | A blank title gets status 400 and an error message | ((r) => r.status === 400 && r.json?.error === "Title is required")(await $fetch("/api/suggestions", { method: "POST", body: JSON.stringify({ title: "   " }) }))
expr | A body without a title is rejected too | (await $fetch("/api/suggestions", { method: "POST", body: JSON.stringify({}) })).status === 400
