---
title: Route Parameters
kind: theory_practice
---
=== theory
An online shop can't write a separate route for every product. Instead, part of the path becomes a **route parameter**: a name starting with `:` that matches whatever is in that spot.

```js
app.get("/rooms/:roomId", (req, res) => {
  res.send(`You picked room ${req.params.roomId}`);
});
```

A request to `/rooms/7` fills `req.params` with `{ roomId: "7" }`. A path can have several parameters, like `/rooms/:roomId/seats/:seat`.

Parameters are always **strings**. If your data uses number ids, convert first, or `===` will never match:

```js
const id = Number(req.params.roomId);
const room = rooms.find((r) => r.id === id);
```

When nothing matches, answer with `404`. In Express, `res.status(code)` sets the status and returns `res`, so you can chain it, and `res.json(data)` sends JSON with the right header:

```js
if (!room) {
  return res.status(404).json({ error: "Room not found" });
}
res.json(room);
```

The `return` stops the handler so it doesn't try to send a second reply.
=== task
In `index.js`, add two routes to the plant shop (port `3000`):

1. `GET /plants/:id` → the plant with that id as JSON, or `404` with `{ "error": "Plant not found" }`.
2. `GET /plants/:id/water` → the text `Water <name> every <waterDays> days`, for example `Water Snake Plant every 14 days`. Unknown id: `404` with `{ "error": "Plant not found" }`.
=== hint
Convert with `Number(req.params.id)` before comparing to `p.id`. A small `findPlant(req)` helper avoids repeating the lookup.
=== starter
import express from "express";

const app = express();

const plants = [
  { id: 1, name: "Fiddle Leaf Fig", waterDays: 7 },
  { id: 2, name: "Snake Plant", waterDays: 14 },
  { id: 3, name: "Boston Fern", waterDays: 3 },
];

app.get("/plants", (req, res) => {
  res.json(plants);
});

// Add GET /plants/:id and GET /plants/:id/water

app.listen(3000, () => {
  console.log("Plant shop on port 3000");
});
=== solution
import express from "express";

const app = express();

const plants = [
  { id: 1, name: "Fiddle Leaf Fig", waterDays: 7 },
  { id: 2, name: "Snake Plant", waterDays: 14 },
  { id: 3, name: "Boston Fern", waterDays: 3 },
];

function findPlant(req) {
  const id = Number(req.params.id);
  return plants.find((p) => p.id === id);
}

app.get("/plants", (req, res) => {
  res.json(plants);
});

app.get("/plants/:id", (req, res) => {
  const plant = findPlant(req);
  if (!plant) {
    return res.status(404).json({ error: "Plant not found" });
  }
  res.json(plant);
});

app.get("/plants/:id/water", (req, res) => {
  const plant = findPlant(req);
  if (!plant) {
    return res.status(404).json({ error: "Plant not found" });
  }
  res.send(`Water ${plant.name} every ${plant.waterDays} days`);
});

app.listen(3000, () => {
  console.log("Plant shop on port 3000");
});
=== tests
expr | GET /plants/2 returns the Snake Plant | (async () => { const p = (await $req("GET", "/plants/2")).json(); return p.id === 2 && p.name === "Snake Plant"; })()
expr | An unknown id is a 404 with an error | (async () => { const r = await $req("GET", "/plants/99"); return r.status === 404 && r.json().error === "Plant not found"; })()
expr | GET /plants/3/water gives watering advice | (await $req("GET", "/plants/3/water")).body === "Water Boston Fern every 3 days"
code | You read req.params | /req\.params/
