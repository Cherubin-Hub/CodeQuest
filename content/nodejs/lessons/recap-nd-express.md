---
title: Recap: Express Basics
kind: mastery
---
=== theory
Time to put Express to work. In this chapter you learned to:

- answer routes with `app.get()` and `res.send()`
- read route parameters from `req.params` (and convert them with `Number()`)
- filter with optional `req.query` values
- accept JSON with `express.json()` and reply `201` with `res.status(201).json()`
- group routes in an `express.Router()` and mount them with `app.use()`

The city museum needs an exhibits API that uses all of it.
=== task
Build the museum API across two files (server on port `3000`).

In `routes/exhibits.js`, the router (exported as default) handles:
1. `GET /` → all exhibits as JSON; with `?room=...`, only exhibits in that room.
2. `GET /:id` → the exhibit with that id, or `404` with `{ "error": "Exhibit not found" }`.
3. `POST /` with `{ "title": "...", "room": "..." }` → create `{ id, title, room }` with `id` = `exhibits.length + 1`, reply `201` with it.

In `index.js`:
4. Turn on `express.json()` and mount the router at `/api/exhibits`.
=== hint
`app.use(express.json())` must come before `app.use("/api/exhibits", exhibitsRouter)` so `req.body` is ready inside the router.
=== starter
==> index.js <==
import express from "express";

const app = express();

// Turn on JSON parsing and mount the exhibits router at /api/exhibits

app.listen(3000, () => {
  console.log("Museum API on port 3000");
});

==> routes/exhibits.js <==
import express from "express";

const router = express.Router();

const exhibits = [
  { id: 1, title: "Clockwork Birds", room: "East" },
  { id: 2, title: "Lost Maps", room: "West" },
  { id: 3, title: "Glass Insects", room: "East" },
];

// Add the three routes

export default router;
=== solution
==> index.js <==
import express from "express";
import exhibitsRouter from "./routes/exhibits.js";

const app = express();

app.use(express.json());
app.use("/api/exhibits", exhibitsRouter);

app.listen(3000, () => {
  console.log("Museum API on port 3000");
});

==> routes/exhibits.js <==
import express from "express";

const router = express.Router();

const exhibits = [
  { id: 1, title: "Clockwork Birds", room: "East" },
  { id: 2, title: "Lost Maps", room: "West" },
  { id: 3, title: "Glass Insects", room: "East" },
];

router.get("/", (req, res) => {
  const { room } = req.query;
  res.json(room ? exhibits.filter((e) => e.room === room) : exhibits);
});

router.get("/:id", (req, res) => {
  const exhibit = exhibits.find((e) => e.id === Number(req.params.id));
  if (!exhibit) {
    return res.status(404).json({ error: "Exhibit not found" });
  }
  res.json(exhibit);
});

router.post("/", (req, res) => {
  const exhibit = {
    id: exhibits.length + 1,
    title: req.body.title,
    room: req.body.room,
  };
  exhibits.push(exhibit);
  res.status(201).json(exhibit);
});

export default router;
=== tests
expr | GET /api/exhibits lists all exhibits | (await $req("GET", "/api/exhibits")).json().length === 3
expr | ?room=East filters by room | (async () => { const list = (await $req("GET", "/api/exhibits?room=East")).json(); return list.length === 2 && list.every((e) => e.room === "East"); })()
expr | GET /api/exhibits/2 finds Lost Maps, /99 is 404 | (async () => { const a = await $req("GET", "/api/exhibits/2"); const b = await $req("GET", "/api/exhibits/99"); return a.json().title === "Lost Maps" && b.status === 404 && b.json().error === "Exhibit not found"; })()
expr | POST /api/exhibits creates an exhibit | (async () => { const r = await $req("POST", "/api/exhibits", { body: { title: "Moon Rocks", room: "North" } }); return r.status === 201 && r.json().id === 4 && (await $req("GET", "/api/exhibits/4")).json().title === "Moon Rocks"; })()
code | You used express.Router() | /express\.Router\(\)/
