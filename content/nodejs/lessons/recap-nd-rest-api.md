---
title: Recap: Building a REST API
kind: mastery
---
=== theory
A REST API gives each resource two URLs and uses the HTTP method to say what should happen:

| Route | Success | Missing |
|---|---|---|
| `GET /things` (+ query options) | 200 list | |
| `GET /things/:id` | 200 item | 404 |
| `POST /things` | 201 new item (400 if invalid) | |
| `PATCH /things/:id` | 200 updated item | 404 |
| `DELETE /things/:id` | 204 | 404 |

Errors are always JSON like `{ "error": "..." }`, so clients can handle every answer the same way.
=== task
Build a full API for a board game café's `games` collection:

1. `GET /games` returns the array. With `?players=N`, keep only games where `minPlayers <= N <= maxPlayers` (convert with `Number()`).
2. `GET /games/:id` returns one game, or `404` with `{ "error": "Game not found" }`.
3. `POST /games` needs a non-empty `title`; otherwise `400` with `{ "error": "title is required" }`. Create `{ id, title, minPlayers, maxPlayers }` using `nextId` and respond `201` with it.
4. `PATCH /games/:id` merges the body into the game and returns it (`404` with the same error if missing).
5. `DELETE /games/:id` removes the game and responds `204` (`404` with the same error if missing).
=== hint
Write one `findGame(id)` helper. For the players filter: `games.filter((g) => g.minPlayers <= n && n <= g.maxPlayers)`.
=== starter
import express from "express";

const app = express();
app.use(express.json());

const games = [
  { id: 1, title: "Harbor Lights", minPlayers: 2, maxPlayers: 4 },
  { id: 2, title: "Moss & Stone", minPlayers: 1, maxPlayers: 2 },
  { id: 3, title: "Sky Caravan", minPlayers: 3, maxPlayers: 6 },
];
let nextId = 4;

// Build the five routes here

app.listen(3000, () => {
  console.log("Game café API on port 3000");
});
=== solution
import express from "express";

const app = express();
app.use(express.json());

const games = [
  { id: 1, title: "Harbor Lights", minPlayers: 2, maxPlayers: 4 },
  { id: 2, title: "Moss & Stone", minPlayers: 1, maxPlayers: 2 },
  { id: 3, title: "Sky Caravan", minPlayers: 3, maxPlayers: 6 },
];
let nextId = 4;

function findGame(id) {
  return games.find((g) => g.id === Number(id));
}

app.get("/games", (req, res) => {
  if (req.query.players) {
    const n = Number(req.query.players);
    return res.json(games.filter((g) => g.minPlayers <= n && n <= g.maxPlayers));
  }
  res.json(games);
});

app.get("/games/:id", (req, res) => {
  const game = findGame(req.params.id);
  if (!game) {
    return res.status(404).json({ error: "Game not found" });
  }
  res.json(game);
});

app.post("/games", (req, res) => {
  const { title, minPlayers, maxPlayers } = req.body;
  if (!title) {
    return res.status(400).json({ error: "title is required" });
  }
  const game = { id: nextId++, title, minPlayers, maxPlayers };
  games.push(game);
  res.status(201).json(game);
});

app.patch("/games/:id", (req, res) => {
  const game = findGame(req.params.id);
  if (!game) {
    return res.status(404).json({ error: "Game not found" });
  }
  Object.assign(game, req.body);
  res.json(game);
});

app.delete("/games/:id", (req, res) => {
  const index = games.findIndex((g) => g.id === Number(req.params.id));
  if (index === -1) {
    return res.status(404).json({ error: "Game not found" });
  }
  games.splice(index, 1);
  res.sendStatus(204);
});

app.listen(3000, () => {
  console.log("Game café API on port 3000");
});
=== tests
expr | GET /games?players=2 returns the 2 games for two players | (async () => { const list = (await $req("GET", "/games?players=2")).json(); return list.length === 2 && list.every((g) => g.minPlayers <= 2 && g.maxPlayers >= 2); })()
expr | GET /games/3 works and /games/9 answers 404 | (async () => { const a = await $req("GET", "/games/3"); const b = await $req("GET", "/games/9"); return a.json().title === "Sky Caravan" && b.status === 404 && b.json().error === "Game not found"; })()
expr | POST validates the title, then creates game 4 with 201 | (async () => { const bad = await $req("POST", "/games", { body: { minPlayers: 2 } }); const ok = await $req("POST", "/games", { body: { title: "Lantern Rush", minPlayers: 2, maxPlayers: 5 } }); return bad.status === 400 && bad.json().error === "title is required" && ok.status === 201 && ok.json().id === 4; })()
expr | PATCH /games/1 updates only the fields sent | (async () => { const g = (await $req("PATCH", "/games/1", { body: { maxPlayers: 5 } })).json(); return g.title === "Harbor Lights" && g.maxPlayers === 5; })()
expr | DELETE /games/2 answers 204, then 404 the second time | (async () => { const a = await $req("DELETE", "/games/2"); const b = await $req("DELETE", "/games/2"); return a.status === 204 && b.status === 404; })()
