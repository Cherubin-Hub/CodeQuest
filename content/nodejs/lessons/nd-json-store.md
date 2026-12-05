---
title: A JSON File Store
kind: theory_practice
---
=== theory
An array in memory is wiped every time the server restarts. The simplest fix is to keep the data in a **JSON file** and move the file code into its own module, a *store*:

```js
// store.js
import fs from "node:fs";

const FILE = "data/maps.json";

export function loadMaps() {
  return JSON.parse(fs.readFileSync(FILE, "utf8"));
}

export function saveMaps(maps) {
  fs.writeFileSync(FILE, JSON.stringify(maps, null, 2));
}
```

The routes no longer care *how* data is kept. They call `loadMaps()`, change the array, and call `saveMaps()`:

```js
const maps = loadMaps();
maps.push(newMap);
saveMaps(maps);
```

Later you could swap the file for a real database by rewriting only `store.js`. The sync functions are fine for a small learning project; the next lesson makes them asynchronous.
=== task
The coffee roaster keeps its beans in `data/beans.json` (already in the folder).

1. In `store.js`, export `loadBeans()` (read and parse `data/beans.json`) and `saveBeans(beans)` (write it back with `JSON.stringify(beans, null, 2)`). Use `node:fs`.
2. In `index.js`, `GET /beans` responds with `loadBeans()`.
3. `POST /beans` loads the beans, adds `{ id, name, origin }` where `id` is the highest existing id plus 1, saves, and responds `201` with the new bean.
=== hint
Highest id: `Math.max(0, ...beans.map((b) => b.id)) + 1`.
=== setup
==> data/beans.json <==
[
  { "id": 1, "name": "Morning Ember", "origin": "Ethiopia" },
  { "id": 2, "name": "Cocoa Ridge", "origin": "Colombia" }
]
=== starter
==> index.js <==
import express from "express";
import { loadBeans, saveBeans } from "./store.js";

const app = express();
app.use(express.json());

// Add GET /beans and POST /beans here

app.listen(3000, () => {
  console.log("Roastery API on port 3000");
});

==> store.js <==
import fs from "node:fs";

const FILE = "data/beans.json";

export function loadBeans() {
  // Read and parse the file
}

export function saveBeans(beans) {
  // Write the beans back to the file
}
=== solution
==> index.js <==
import express from "express";
import { loadBeans, saveBeans } from "./store.js";

const app = express();
app.use(express.json());

app.get("/beans", (req, res) => {
  res.json(loadBeans());
});

app.post("/beans", (req, res) => {
  const beans = loadBeans();
  const { name, origin } = req.body;
  const bean = { id: Math.max(0, ...beans.map((b) => b.id)) + 1, name, origin };
  beans.push(bean);
  saveBeans(beans);
  res.status(201).json(bean);
});

app.listen(3000, () => {
  console.log("Roastery API on port 3000");
});

==> store.js <==
import fs from "node:fs";

const FILE = "data/beans.json";

export function loadBeans() {
  return JSON.parse(fs.readFileSync(FILE, "utf8"));
}

export function saveBeans(beans) {
  fs.writeFileSync(FILE, JSON.stringify(beans, null, 2));
}
=== tests
expr | loadBeans() returns the 2 beans from the file | $exports("store.js").loadBeans().length === 2
expr | GET /beans responds with the beans | (await $req("GET", "/beans")).json()[1].name === "Cocoa Ridge"
expr | POST /beans answers 201 with id 3 | (async () => { const r = await $req("POST", "/beans", { body: { name: "Dusk Velvet", origin: "Kenya" } }); return r.status === 201 && r.json().id === 3 && r.json().origin === "Kenya"; })()
expr | The new bean is saved in data/beans.json | JSON.parse($file("data/beans.json")).some((b) => b.name === "Dusk Velvet")
expr | The file is pretty-printed with 2 spaces | $file("data/beans.json").includes("\n    \"name\": \"Dusk Velvet\"")
