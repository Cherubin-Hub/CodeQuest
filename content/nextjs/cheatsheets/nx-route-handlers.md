## A route handler
```js
// app/api/bikes/route.js  →  /api/bikes
import { NextResponse } from "next/server";
import { bikes } from "@/lib/bikes";

export async function GET() {
  return NextResponse.json(bikes);
}
```
Export one function per HTTP method. Always return a `Response`.

| Rule | Meaning |
|---|---|
| `route.js` + `page.jsx` in one folder | Not allowed |
| Method not exported | `405 Method Not Allowed` |
| `NextResponse.json(data)` | JSON body + `Content-Type: application/json` |

## Reading a JSON body
```js
export async function POST(request) {
  const body = await request.json();
  const title = (body.title || "").trim();
  if (!title) {
    return NextResponse.json({ error: "Title is required" }, { status: 400 });
  }
  return NextResponse.json({ title }, { status: 201 });
}
```

## Status codes
| Code | When |
|---|---|
| `200` | OK (the default) |
| `201` | Something new was created |
| `400` | The request data is wrong |
| `404` | Nothing matches |
| `405` | Method not supported |

## Query strings
```js
// /api/games?players=4
export async function GET(request) {
  const players = request.nextUrl.searchParams.get("players");
  // null when the URL has no ?players=
}
```

## Dynamic handlers
```js
// app/api/trails/[id]/route.js  →  /api/trails/lake-walk
export async function GET(request, { params }) {
  const { id } = await params;
}
```
`params` is a Promise: await it.

## Fetching from a Client Component
```jsx
"use client";
useEffect(() => {
  fetch("/api/roasts")
    .then((res) => res.json())
    .then((data) => setRoasts(data));
}, []);
```
Server Components don't need this: they read the data source directly.
