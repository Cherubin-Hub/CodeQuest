---
title: Creating Resources
kind: theory_practice
---
=== theory
Creating is the "C" in CRUD. The client sends `POST /collection` with a JSON body, and the server:

1. checks the body has what it needs (400 if not),
2. gives the new item an **id** the client did not choose,
3. stores it and answers **201 Created** with the full new item.

A simple way to hand out ids is a counter that only ever goes up. Even if items are later deleted, an id is never reused:

```js
let nextId = 4;

app.post("/kites", (req, res) => {
  const { colour } = req.body;
  if (!colour) {
    return res.status(400).json({ error: "colour is required" });
  }
  const kite = { id: nextId++, colour };
  kites.push(kite);
  res.status(201).json(kite);
});
```

`nextId++` uses the current value, then adds one for next time. Sending the new item back saves the client a second request just to learn its id.
=== task
The pet shelter API already lists its animals. Add `POST /pets`:

1. Read `name` and `species` from the JSON body (`express.json()` is already set up).
2. If `name` is missing or empty, respond with status `400` and `{ "error": "name is required" }`.
3. Otherwise create `{ id, name, species }` using `nextId` (then increase it), push it into `pets`, and respond with status `201` and the new pet as JSON.
=== hint
`const pet = { id: nextId++, name, species };` then `pets.push(pet)` and `res.status(201).json(pet)`.
=== starter
import express from "express";

const app = express();
app.use(express.json());

const pets = [
  { id: 1, name: "Biscuit", species: "dog" },
  { id: 2, name: "Pebble", species: "tortoise" },
];
let nextId = 3;

app.get("/pets", (req, res) => {
  res.json(pets);
});

// Add POST /pets here

app.listen(3000, () => {
  console.log("Shelter API on port 3000");
});
=== solution
import express from "express";

const app = express();
app.use(express.json());

const pets = [
  { id: 1, name: "Biscuit", species: "dog" },
  { id: 2, name: "Pebble", species: "tortoise" },
];
let nextId = 3;

app.get("/pets", (req, res) => {
  res.json(pets);
});

app.post("/pets", (req, res) => {
  const { name, species } = req.body;
  if (!name) {
    return res.status(400).json({ error: "name is required" });
  }
  const pet = { id: nextId++, name, species };
  pets.push(pet);
  res.status(201).json(pet);
});

app.listen(3000, () => {
  console.log("Shelter API on port 3000");
});
=== tests
expr | POST /pets answers 201 with the new pet and id 3 | (async () => { const r = await $req("POST", "/pets", { body: { name: "Mochi", species: "cat" } }); return r.status === 201 && r.json().id === 3 && r.json().name === "Mochi" && r.json().species === "cat"; })()
expr | A pet without a name gets 400 and the error message | (async () => { const r = await $req("POST", "/pets", { body: { species: "rabbit" } }); return r.status === 400 && r.json().error === "name is required"; })()
expr | New pets show up in GET /pets with increasing ids | (async () => { const r = await $req("POST", "/pets", { body: { name: "Clover", species: "rabbit" } }); const list = (await $req("GET", "/pets")).json(); return r.json().id === 4 && list.some((p) => p.name === "Clover"); })()
