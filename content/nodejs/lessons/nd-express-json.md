---
title: Receiving JSON in Express
kind: theory_practice
---
=== theory
Remember collecting `data` chunks and calling `JSON.parse` by hand? Express does it in one line. `express.json()` reads JSON request bodies and puts the parsed object on `req.body`:

```js
const app = express();
app.use(express.json());
```

`app.use()` runs it for every request, so add it before your routes. Now a `POST` handler can read the data directly:

```js
app.post("/rsvps", (req, res) => {
  const rsvp = { id: rsvps.length + 1, guest: req.body.guest };
  rsvps.push(rsvp);
  res.status(201).json(rsvp);
});
```

`201 Created` is the status that says "I made something new". Replying with the new item (including its `id`) lets the client know exactly what was saved.

Without `app.use(express.json())`, `req.body` is `undefined` and reading `req.body.guest` crashes the handler, so this line is the first thing to check when a `POST` route misbehaves.
=== task
In `index.js`, let members add games to the board game club (port `3000`):

1. Turn on JSON body parsing with `express.json()`.
2. `POST /games` with a body like `{ "title": "Azul", "players": 4 }` creates `{ id, title, players }`, where `id` is `games.length + 1`, pushes it into `games` and replies `201` with the new game as JSON.
3. `GET /games` already lists all games.
=== hint
Add `app.use(express.json());` right after `const app = express();`, then `app.post("/games", ...)` that ends with `res.status(201).json(game)`.
=== starter
import express from "express";

const app = express();
// Turn on JSON body parsing here

const games = [
  { id: 1, title: "Carcassonne", players: 5 },
  { id: 2, title: "Codenames", players: 8 },
];

app.get("/games", (req, res) => {
  res.json(games);
});

// Add POST /games

app.listen(3000, () => {
  console.log("Game club on port 3000");
});
=== solution
import express from "express";

const app = express();
app.use(express.json());

const games = [
  { id: 1, title: "Carcassonne", players: 5 },
  { id: 2, title: "Codenames", players: 8 },
];

app.get("/games", (req, res) => {
  res.json(games);
});

app.post("/games", (req, res) => {
  const game = {
    id: games.length + 1,
    title: req.body.title,
    players: req.body.players,
  };
  games.push(game);
  res.status(201).json(game);
});

app.listen(3000, () => {
  console.log("Game club on port 3000");
});
=== tests
expr | POST /games replies 201 with the new game | (async () => { const r = await $req("POST", "/games", { body: { title: "Azul", players: 4 } }); const g = r.json(); return r.status === 201 && g.id === 3 && g.title === "Azul" && g.players === 4; })()
expr | The new game appears in GET /games | (async () => { await $req("POST", "/games", { body: { title: "Wingspan", players: 5 } }); return (await $req("GET", "/games")).json().some((g) => g.title === "Wingspan"); })()
code | You used express.json() | /express\.json\(\)/
code | You set the 201 status | /status\(\s*201\s*\)/
