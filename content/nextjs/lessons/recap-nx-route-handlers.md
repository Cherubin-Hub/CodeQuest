---
title: Recap: Route Handlers
kind: mastery
---
=== theory
A `route.js` file inside `app` turns a URL into an endpoint. Export one function per HTTP method (`GET`, `POST`, ...) and always return a `Response`, usually `NextResponse.json(data, { status })`.

- `await request.json()` reads a JSON body; validate it and answer `400` or `201`.
- `request.nextUrl.searchParams.get("x")` reads `?x=` from the URL.
- `[id]` folders give the handler `{ params }`; await it and answer `404` when nothing matches.
=== task
Build the API for the Meeple Board Game Café, using `games` from `@/lib/games`.

In `app/api/games/route.js`:
1. `GET(request)`: return all games. If the URL has `?players=N`, return only games whose `maxPlayers` is **at least** `N` (convert it with `Number`).
2. `POST(request)`: read the JSON body. If `name` is missing or blank, return `{ error: "Name is required" }` with status **400**. Otherwise create `{ id: String(games.length + 1), name, maxPlayers }` (name trimmed, `maxPlayers` from the body), push it into `games` and return it with status **201**.

In `app/api/games/[id]/route.js`:
3. `GET(request, { params })`: return the game whose `id` matches, or `{ error: "Game not found" }` with status **404**.
=== hint
In `GET`, start with `const players = request.nextUrl.searchParams.get("players");` and only filter when it isn't `null`.
=== setup
==> lib/games.js <==
export const games = [
  { id: "1", name: "Castle Builders", maxPlayers: 4 },
  { id: "2", name: "Duel of Owls", maxPlayers: 2 },
  { id: "3", name: "Harbor Traders", maxPlayers: 6 },
];
=== starter
==> app/page.jsx <==
export default function Home() {
  return (
    <main>
      <h1>Meeple Board Game Cafe</h1>
      <p>Our game shelf is available at /api/games.</p>
    </main>
  );
}

==> app/api/games/route.js <==
import { NextResponse } from "next/server";
import { games } from "@/lib/games";

// GET: all games, or only those with maxPlayers >= ?players

// POST: add a game
=== solution
==> app/page.jsx <==
export default function Home() {
  return (
    <main>
      <h1>Meeple Board Game Cafe</h1>
      <p>Our game shelf is available at /api/games.</p>
    </main>
  );
}

==> app/api/games/route.js <==
import { NextResponse } from "next/server";
import { games } from "@/lib/games";

export async function GET(request) {
  const players = request.nextUrl.searchParams.get("players");
  if (players === null) {
    return NextResponse.json(games);
  }
  const fitting = games.filter((game) => game.maxPlayers >= Number(players));
  return NextResponse.json(fitting);
}

export async function POST(request) {
  const body = await request.json();
  const name = (body.name || "").trim();
  if (!name) {
    return NextResponse.json({ error: "Name is required" }, { status: 400 });
  }
  const game = { id: String(games.length + 1), name, maxPlayers: body.maxPlayers };
  games.push(game);
  return NextResponse.json(game, { status: 201 });
}

==> app/api/games/[id]/route.js <==
import { NextResponse } from "next/server";
import { games } from "@/lib/games";

export async function GET(request, { params }) {
  const { id } = await params;
  const game = games.find((g) => g.id === id);
  if (!game) {
    return NextResponse.json({ error: "Game not found" }, { status: 404 });
  }
  return NextResponse.json(game);
}
=== tests
expr | GET /api/games returns all 3 games | (await $fetch("/api/games")).json?.length === 3
expr | ?players=4 returns only the 2 games for 4 or more players | ((r) => r.json?.length === 2 && r.json.every((g) => g.maxPlayers >= 4))(await $fetch("/api/games?players=4"))
expr | POST adds a game with status 201 and id "4" | ((r) => r.status === 201 && r.json?.id === "4" && r.json?.name === "Tile Quest")(await $fetch("/api/games", { method: "POST", body: JSON.stringify({ name: " Tile Quest ", maxPlayers: 5 }) }))
expr | POST without a name gets 400 and an error | ((r) => r.status === 400 && r.json?.error === "Name is required")(await $fetch("/api/games", { method: "POST", body: JSON.stringify({ maxPlayers: 3 }) }))
expr | /api/games/2 finds Duel of Owls and /api/games/9 is a 404 | (await $fetch("/api/games/2")).json?.name === "Duel of Owls" && ((r) => r.status === 404 && r.json?.error === "Game not found")(await $fetch("/api/games/9"))
