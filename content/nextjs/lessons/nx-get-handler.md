---
title: Your First Route Handler
kind: theory_practice
---
=== theory
Pages send HTML to people. Sometimes you want to send **data** instead, for a mobile app, a partner site, or your own client code. In Next.js you do that with a **route handler**: a file called `route.js` inside `app`.

The folder path becomes the URL, just like pages. By convention, data endpoints live under `app/api/`. Inside the file you export a function **named after the HTTP method** it answers:

```js
// app/api/flavors/route.js
import { NextResponse } from "next/server";

const flavors = ["Lemon", "Mango", "Pistachio"];

export async function GET() {
  return NextResponse.json(flavors);
}
```

A request for `/api/flavors` now gets the array back as JSON. `NextResponse.json(data)` turns the value into a JSON body and sets the `Content-Type: application/json` header for you. A handler must always **return a Response**.

Two rules to remember: a folder can't have both a `page.jsx` and a `route.js`, and a method you didn't export (say, `POST`) answers with **405 Method Not Allowed**.
=== task
The bike rental shop wants an API for its fleet. The data is ready in `lib/bikes.js`.

1. Click **New file** and create `app/api/bikes/route.js`.
2. Import `NextResponse` from `next/server` and `bikes` from `@/lib/bikes`.
3. Export an async function `GET` that returns `NextResponse.json(bikes)`.

The tests call `/api/bikes` for you and check the JSON that comes back.
=== hint
The file needs one import line per module, then `export async function GET() { return NextResponse.json(bikes); }`.
=== setup
==> lib/bikes.js <==
export const bikes = [
  { id: 1, name: "City Cruiser", type: "city", pricePerHour: 6 },
  { id: 2, name: "Trail Hopper", type: "mountain", pricePerHour: 9 },
  { id: 3, name: "Cargo Mule", type: "cargo", pricePerHour: 11 },
];
=== starter
==> app/page.jsx <==
export default function Home() {
  return (
    <main>
      <h1>Spokes Bike Rental</h1>
      <p>Our fleet data will be available at /api/bikes.</p>
    </main>
  );
}
=== solution
==> app/page.jsx <==
export default function Home() {
  return (
    <main>
      <h1>Spokes Bike Rental</h1>
      <p>Our fleet data will be available at /api/bikes.</p>
    </main>
  );
}

==> app/api/bikes/route.js <==
import { NextResponse } from "next/server";
import { bikes } from "@/lib/bikes";

export async function GET() {
  return NextResponse.json(bikes);
}
=== tests
expr | GET /api/bikes answers with status 200 | (await $fetch("/api/bikes")).status === 200
expr | The response contains all 3 bikes | (await $fetch("/api/bikes")).json?.length === 3
expr | The first bike is the City Cruiser | (await $fetch("/api/bikes")).json?.[0]?.name === "City Cruiser"
expr | The response is sent as JSON | ((await $fetch("/api/bikes")).headers["content-type"] || "").includes("application/json")
code | The handler uses NextResponse.json | /NextResponse\.json\(/
