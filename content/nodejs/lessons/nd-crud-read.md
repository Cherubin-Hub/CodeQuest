---
title: Reading Resources
kind: theory_practice
---
=== theory
A **REST API** organises data as *resources*, each with its own URL. The same handful of routes appears in almost every API, so clients can guess how yours works:

| Method | Path | Meaning |
|---|---|---|
| GET | `/bikes` | list every bike |
| GET | `/bikes/:id` | one bike |

Reading is the "R" in **CRUD** (Create, Read, Update, Delete). For now the data lives in an array in memory. To fetch one item, turn the route parameter into a number and search with `find()`. When nothing matches, answer with **404** and a small JSON error, so clients always get JSON back:

```js
app.get("/lanterns/:id", (req, res) => {
  const lantern = lanterns.find((l) => l.id === Number(req.params.id));
  if (!lantern) {
    return res.status(404).json({ error: "Lantern not found" });
  }
  res.json(lantern);
});
```

The `return` matters: it stops the handler so it never tries to send a second response.
=== task
The bike rental shop keeps its fleet in the `bikes` array.

1. Add `GET /bikes` that responds with the whole `bikes` array as JSON.
2. Add `GET /bikes/:id` that responds with the matching bike as JSON.
3. If no bike has that id, respond with status `404` and the JSON `{ "error": "Bike not found" }`.
=== hint
Use `bikes.find((b) => b.id === Number(req.params.id))` and `return res.status(404).json(...)` when it comes back `undefined`.
=== starter
import express from "express";

const app = express();

const bikes = [
  { id: 1, model: "Trail Hopper", type: "mountain" },
  { id: 2, model: "City Glide", type: "city" },
  { id: 3, model: "Swift Arrow", type: "road" },
];

// Add GET /bikes and GET /bikes/:id here

app.listen(3000, () => {
  console.log("Bike rental API on port 3000");
});
=== solution
import express from "express";

const app = express();

const bikes = [
  { id: 1, model: "Trail Hopper", type: "mountain" },
  { id: 2, model: "City Glide", type: "city" },
  { id: 3, model: "Swift Arrow", type: "road" },
];

app.get("/bikes", (req, res) => {
  res.json(bikes);
});

app.get("/bikes/:id", (req, res) => {
  const bike = bikes.find((b) => b.id === Number(req.params.id));
  if (!bike) {
    return res.status(404).json({ error: "Bike not found" });
  }
  res.json(bike);
});

app.listen(3000, () => {
  console.log("Bike rental API on port 3000");
});
=== tests
expr | GET /bikes returns all 3 bikes | (await $req("GET", "/bikes")).json().length === 3
expr | GET /bikes/2 returns City Glide | (await $req("GET", "/bikes/2")).json().model === "City Glide"
expr | An unknown id gets status 404 | (await $req("GET", "/bikes/42")).status === 404
expr | The 404 body is { error: "Bike not found" } | (await $req("GET", "/bikes/42")).json().error === "Bike not found"
