---
title: Updating Resources
kind: theory_practice
---
=== theory
Updating is the "U" in CRUD, and REST offers two flavours:

| Method | Body | Effect |
|---|---|---|
| PUT | the whole item | replaces every field |
| PATCH | only some fields | changes just those fields |

Both start the same way: find the item, and answer **404** if it does not exist. Then PUT overwrites the fields while keeping the id, and PATCH merges the body into the existing object with `Object.assign()`:

```js
app.patch("/telescopes/:id", (req, res) => {
  const scope = telescopes.find((t) => t.id === Number(req.params.id));
  if (!scope) {
    return res.status(404).json({ error: "Telescope not found" });
  }
  Object.assign(scope, req.body);
  res.json(scope);
});
```

If the body is `{ "zoom": 80 }`, only `zoom` changes; the rest stays as it was. Because `find()` returns the object stored in the array, changing `scope` changes the array too. Both routes answer **200** with the updated item.
=== task
The plant shop needs two update routes for `/plants/:id`:

1. `PUT /plants/:id`: set the plant's `name` and `price` from the body (keep its `id`) and respond with the updated plant.
2. `PATCH /plants/:id`: change only the fields sent in the body and respond with the updated plant.
3. Both routes respond with status `404` and `{ "error": "Plant not found" }` when the id does not exist.
=== hint
Write a small `findPlant(req)` helper so both routes can share the lookup. In PUT assign `plant.name = req.body.name` and `plant.price = req.body.price`.
=== starter
import express from "express";

const app = express();
app.use(express.json());

const plants = [
  { id: 1, name: "Fern", price: 12 },
  { id: 2, name: "Snake Plant", price: 18 },
  { id: 3, name: "Cactus", price: 7 },
];

app.get("/plants/:id", (req, res) => {
  const plant = plants.find((p) => p.id === Number(req.params.id));
  if (!plant) {
    return res.status(404).json({ error: "Plant not found" });
  }
  res.json(plant);
});

// Add PUT /plants/:id and PATCH /plants/:id here

app.listen(3000, () => {
  console.log("Plant shop API on port 3000");
});
=== solution
import express from "express";

const app = express();
app.use(express.json());

const plants = [
  { id: 1, name: "Fern", price: 12 },
  { id: 2, name: "Snake Plant", price: 18 },
  { id: 3, name: "Cactus", price: 7 },
];

function findPlant(req) {
  return plants.find((p) => p.id === Number(req.params.id));
}

app.get("/plants/:id", (req, res) => {
  const plant = findPlant(req);
  if (!plant) {
    return res.status(404).json({ error: "Plant not found" });
  }
  res.json(plant);
});

app.put("/plants/:id", (req, res) => {
  const plant = findPlant(req);
  if (!plant) {
    return res.status(404).json({ error: "Plant not found" });
  }
  plant.name = req.body.name;
  plant.price = req.body.price;
  res.json(plant);
});

app.patch("/plants/:id", (req, res) => {
  const plant = findPlant(req);
  if (!plant) {
    return res.status(404).json({ error: "Plant not found" });
  }
  Object.assign(plant, req.body);
  res.json(plant);
});

app.listen(3000, () => {
  console.log("Plant shop API on port 3000");
});
=== tests
expr | PATCH /plants/1 changes only the price | (async () => { const p = (await $req("PATCH", "/plants/1", { body: { price: 15 } })).json(); return p.id === 1 && p.name === "Fern" && p.price === 15; })()
expr | PUT /plants/2 replaces name and price | (async () => { const p = (await $req("PUT", "/plants/2", { body: { name: "Monstera", price: 30 } })).json(); return p.id === 2 && p.name === "Monstera" && p.price === 30; })()
expr | The change is saved: GET /plants/2 shows the new name | (await $req("GET", "/plants/2")).json().name === "Monstera"
expr | PUT and PATCH on a missing plant answer 404 | (async () => { const a = await $req("PUT", "/plants/99", { body: { name: "X", price: 1 } }); const b = await $req("PATCH", "/plants/99", { body: { price: 1 } }); return a.status === 404 && b.status === 404 && b.json().error === "Plant not found"; })()
