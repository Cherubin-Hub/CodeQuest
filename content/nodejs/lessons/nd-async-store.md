---
title: An Async File Store
kind: theory_practice
---
=== theory
`readFileSync` makes the whole server wait while the disk works. With one visitor nobody notices; with hundreds, every request queues behind the file. The fix is the promise-based API from `node:fs/promises`, used inside **async** route handlers:

```js
import fs from "node:fs/promises";

async function loadStops() {
  const text = await fs.readFile("data/stops.json", "utf8");
  return JSON.parse(text);
}

app.get("/stops", async (req, res) => {
  const stops = await loadStops();
  res.json(stops);
});
```

While one request waits for the disk, Node is free to serve others. Remember that an `async` function always returns a promise, so every caller needs `await`, including the store's own helpers.

A bonus of Express 5: if an async handler throws (for example the file is broken JSON), the error goes to Express's error handling instead of crashing the server.
=== task
The hiking club stores its trails in `data/trails.json`. Use `node:fs/promises` (no `readFileSync` or `writeFileSync`).

1. In `store.js`, export async `loadTrails()` and `saveTrails(trails)` (write with `JSON.stringify(trails, null, 2)`).
2. `GET /trails` responds with the trails from the file.
3. `POST /trails` adds `{ id, name, km }` with `id` = highest id + 1, saves, and responds `201` with the new trail.
=== hint
Make the handlers `async (req, res) => { ... }` and put `await` in front of `loadTrails()` and `saveTrails(...)`.
=== setup
==> data/trails.json <==
[
  { "id": 1, "name": "Pinecrest Loop", "km": 6.5 },
  { "id": 2, "name": "Eagle Ridge", "km": 12 },
  { "id": 3, "name": "Willow Creek", "km": 4 }
]
=== starter
==> index.js <==
import express from "express";
import { loadTrails, saveTrails } from "./store.js";

const app = express();
app.use(express.json());

// Add async GET /trails and POST /trails here

app.listen(3000, () => {
  console.log("Trails API on port 3000");
});

==> store.js <==
import fs from "node:fs/promises";

const FILE = "data/trails.json";

// Export async loadTrails() and saveTrails(trails)
=== solution
==> index.js <==
import express from "express";
import { loadTrails, saveTrails } from "./store.js";

const app = express();
app.use(express.json());

app.get("/trails", async (req, res) => {
  res.json(await loadTrails());
});

app.post("/trails", async (req, res) => {
  const trails = await loadTrails();
  const { name, km } = req.body;
  const trail = { id: Math.max(0, ...trails.map((t) => t.id)) + 1, name, km };
  trails.push(trail);
  await saveTrails(trails);
  res.status(201).json(trail);
});

app.listen(3000, () => {
  console.log("Trails API on port 3000");
});

==> store.js <==
import fs from "node:fs/promises";

const FILE = "data/trails.json";

export async function loadTrails() {
  const text = await fs.readFile(FILE, "utf8");
  return JSON.parse(text);
}

export async function saveTrails(trails) {
  await fs.writeFile(FILE, JSON.stringify(trails, null, 2));
}
=== tests
expr | GET /trails responds with the 3 trails | (await $req("GET", "/trails")).json().length === 3
expr | POST /trails answers 201 with id 4 | (async () => { const r = await $req("POST", "/trails", { body: { name: "Foxglove Path", km: 8 } }); return r.status === 201 && r.json().id === 4; })()
expr | The new trail is written to data/trails.json | JSON.parse($file("data/trails.json")).some((t) => t.name === "Foxglove Path")
expr | loadTrails() returns a promise | typeof $exports("store.js").loadTrails().then === "function"
nocode | You did not use the sync file functions | /readFileSync|writeFileSync/
