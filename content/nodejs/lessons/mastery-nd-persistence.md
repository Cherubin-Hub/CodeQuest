---
title: Mastery Challenge
kind: mastery
---
=== theory
Time to make an API that remembers! You will combine the whole chapter: settings from `.env`, an async file store, and routes that load, change and save data. This is the shape of most small real-world backends, so take your time and test each route as you go.
=== task
The city museum's exhibit API is configured by `.env` (`PORT` and `DATA_FILE`).

1. `config.js`: call `process.loadEnvFile()` and export `config` with `port` (number, fallback `3000`) and `dataFile` (fallback `"exhibits.json"`).
2. `store.js`: export async `loadExhibits()` and `saveExhibits(list)` that read/write `config.dataFile` with `node:fs/promises` (save with `JSON.stringify(list, null, 2)`).
3. `index.js` routes (all handlers `async`):
   - `GET /exhibits` responds with the list.
   - `POST /exhibits` needs a non-empty `title`, else `400` with `{ "error": "title is required" }`. Add `{ id, title, room }` (`id` = highest id + 1), save, respond `201` with it.
   - `DELETE /exhibits/:id` removes and saves, responding `204`, or `404` with `{ "error": "Exhibit not found" }`.
4. Listen on `config.port` and log `Museum API listening on port <port>`.
=== hint
Every route starts with `const list = await loadExhibits();`. Routes that change the list end with `await saveExhibits(list);` before responding.
=== setup
==> .env <==
PORT=5050
DATA_FILE=data/exhibits.json

==> data/exhibits.json <==
[
  { "id": 1, "title": "Bronze Age Tools", "room": "A" },
  { "id": 2, "title": "Ocean Maps", "room": "B" },
  { "id": 3, "title": "Clocks of Prague", "room": "B" }
]
=== starter
==> index.js <==
import express from "express";

const app = express();
app.use(express.json());

// Import config and the store, then add the three routes

app.listen(3000, () => {
  console.log("Museum API listening on port 3000");
});

==> config.js <==
// Load .env and export config

==> store.js <==
// Export async loadExhibits() and saveExhibits(list)
=== solution
==> index.js <==
import express from "express";
import { config } from "./config.js";
import { loadExhibits, saveExhibits } from "./store.js";

const app = express();
app.use(express.json());

app.get("/exhibits", async (req, res) => {
  res.json(await loadExhibits());
});

app.post("/exhibits", async (req, res) => {
  const { title, room } = req.body;
  if (!title) {
    return res.status(400).json({ error: "title is required" });
  }
  const list = await loadExhibits();
  const exhibit = { id: Math.max(0, ...list.map((e) => e.id)) + 1, title, room };
  list.push(exhibit);
  await saveExhibits(list);
  res.status(201).json(exhibit);
});

app.delete("/exhibits/:id", async (req, res) => {
  const list = await loadExhibits();
  const index = list.findIndex((e) => e.id === Number(req.params.id));
  if (index === -1) {
    return res.status(404).json({ error: "Exhibit not found" });
  }
  list.splice(index, 1);
  await saveExhibits(list);
  res.sendStatus(204);
});

app.listen(config.port, () => {
  console.log(`Museum API listening on port ${config.port}`);
});

==> config.js <==
process.loadEnvFile();

export const config = {
  port: Number(process.env.PORT) || 3000,
  dataFile: process.env.DATA_FILE ?? "exhibits.json",
};

==> store.js <==
import fs from "node:fs/promises";
import { config } from "./config.js";

export async function loadExhibits() {
  return JSON.parse(await fs.readFile(config.dataFile, "utf8"));
}

export async function saveExhibits(list) {
  await fs.writeFile(config.dataFile, JSON.stringify(list, null, 2));
}
=== tests
output | The server logs the port from .env | Museum API listening on port 5050
expr | GET /exhibits on port 5050 returns 3 exhibits | (await $req("GET", "/exhibits", { port: 5050 })).json().length === 3
expr | POST /exhibits creates exhibit 4 and saves it to the file | (async () => { const r = await $req("POST", "/exhibits", { body: { title: "Glass Insects", room: "C" } }); return r.status === 201 && r.json().id === 4 && JSON.parse($file("data/exhibits.json")).length === 4; })()
expr | POST without a title answers 400 | (async () => { const r = await $req("POST", "/exhibits", { body: { room: "C" } }); return r.status === 400 && r.json().error === "title is required"; })()
expr | DELETE /exhibits/2 answers 204 and saves; a missing id answers 404 | (async () => { const a = await $req("DELETE", "/exhibits/2"); const b = await $req("DELETE", "/exhibits/2"); const saved = JSON.parse($file("data/exhibits.json")); return a.status === 204 && b.status === 404 && b.json().error === "Exhibit not found" && !saved.some((e) => e.id === 2); })()
