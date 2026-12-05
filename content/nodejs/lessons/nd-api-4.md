---
title: Step 4: Delete and Handle Errors
kind: theory_practice
xp: 15
---
=== theory
The last step makes the API complete and polite. Three additions:

- **DELETE** a recipe (204, or 404 if it does not exist), saving the file afterwards.
- A **404 catch-all**: `app.use()` with no path, placed after every route, so unknown URLs get JSON instead of Express's HTML page.
- An **error handler** with four parameters, placed last. Errors such as a broken JSON body arrive here with `err.status` set (400); anything without a status is a real bug (500):

```js
app.use((err, req, res, next) => {
  const status = err.status || 500;
  res.status(status).json({ error: status === 500 ? "Oops" : "Bad input" });
});
```

Order is everything: routes first, then the catch-all, then the error handler.
=== task
1. `DELETE /recipes/:id` removes the recipe, saves the file and responds `204`; if it does not exist, `404` with `{ "error": "Recipe not found" }`.
2. After all routes, add a catch-all that responds `404` with `{ "error": "Route not found" }`.
3. Last, add error middleware: status is `err.status` or `500`. Respond with `{ "error": "Invalid request body" }` for statuses below 500, and `{ "error": "Something went wrong" }` for 500.
=== hint
The error handler must have exactly four parameters `(err, req, res, next)` so Express recognises it.
=== setup
==> data/recipes.json <==
[
  { "id": 1, "title": "Lemon Drizzle Cake", "minutes": 55, "tags": ["dessert", "baking"] },
  { "id": 2, "title": "Green Pea Soup", "minutes": 25, "tags": ["vegetarian", "soup"] },
  { "id": 3, "title": "Chili Bean Tacos", "minutes": 30, "tags": ["vegetarian", "dinner"] },
  { "id": 4, "title": "Overnight Oats", "minutes": 5, "tags": ["breakfast", "vegetarian"] }
]
=== starter
import express from "express";
import fs from "node:fs";

const DATA_FILE = "data/recipes.json";
const recipes = JSON.parse(fs.readFileSync(DATA_FILE, "utf8"));

const app = express();
app.use(express.json());

app.get("/recipes", (req, res) => {
  let results = recipes;
  if (req.query.tag) {
    results = results.filter((r) => r.tags.includes(req.query.tag));
  }
  if (req.query.maxMinutes) {
    const max = Number(req.query.maxMinutes);
    results = results.filter((r) => r.minutes <= max);
  }
  res.json(results);
});

app.get("/recipes/:id", (req, res) => {
  const recipe = recipes.find((r) => r.id === Number(req.params.id));
  if (!recipe) {
    return res.status(404).json({ error: "Recipe not found" });
  }
  res.json(recipe);
});

function saveRecipes() {
  fs.writeFileSync(DATA_FILE, JSON.stringify(recipes, null, 2));
}

app.post("/recipes", (req, res) => {
  const { title, minutes, tags } = req.body;
  if (typeof title !== "string" || !title || typeof minutes !== "number" || minutes <= 0) {
    return res.status(400).json({ error: "title and minutes are required" });
  }
  const recipe = {
    id: Math.max(0, ...recipes.map((r) => r.id)) + 1,
    title,
    minutes,
    tags: Array.isArray(tags) ? tags : [],
  };
  recipes.push(recipe);
  saveRecipes();
  res.status(201).json(recipe);
});

// Step 4: add DELETE /recipes/:id, a 404 catch-all and an error handler

app.listen(3000, () => {
  console.log("Recipe API ready on port 3000");
});
=== solution
import express from "express";
import fs from "node:fs";

const DATA_FILE = "data/recipes.json";
const recipes = JSON.parse(fs.readFileSync(DATA_FILE, "utf8"));

const app = express();
app.use(express.json());

app.get("/recipes", (req, res) => {
  let results = recipes;
  if (req.query.tag) {
    results = results.filter((r) => r.tags.includes(req.query.tag));
  }
  if (req.query.maxMinutes) {
    const max = Number(req.query.maxMinutes);
    results = results.filter((r) => r.minutes <= max);
  }
  res.json(results);
});

app.get("/recipes/:id", (req, res) => {
  const recipe = recipes.find((r) => r.id === Number(req.params.id));
  if (!recipe) {
    return res.status(404).json({ error: "Recipe not found" });
  }
  res.json(recipe);
});

function saveRecipes() {
  fs.writeFileSync(DATA_FILE, JSON.stringify(recipes, null, 2));
}

app.post("/recipes", (req, res) => {
  const { title, minutes, tags } = req.body;
  if (typeof title !== "string" || !title || typeof minutes !== "number" || minutes <= 0) {
    return res.status(400).json({ error: "title and minutes are required" });
  }
  const recipe = {
    id: Math.max(0, ...recipes.map((r) => r.id)) + 1,
    title,
    minutes,
    tags: Array.isArray(tags) ? tags : [],
  };
  recipes.push(recipe);
  saveRecipes();
  res.status(201).json(recipe);
});

app.delete("/recipes/:id", (req, res) => {
  const index = recipes.findIndex((r) => r.id === Number(req.params.id));
  if (index === -1) {
    return res.status(404).json({ error: "Recipe not found" });
  }
  recipes.splice(index, 1);
  saveRecipes();
  res.sendStatus(204);
});

app.use((req, res) => {
  res.status(404).json({ error: "Route not found" });
});

app.use((err, req, res, next) => {
  const status = err.status || 500;
  const message = status < 500 ? "Invalid request body" : "Something went wrong";
  res.status(status).json({ error: message });
});

app.listen(3000, () => {
  console.log("Recipe API ready on port 3000");
});
=== tests
expr | DELETE /recipes/1 answers 204 and updates the file | (async () => { const r = await $req("DELETE", "/recipes/1"); return r.status === 204 && !JSON.parse($file("data/recipes.json")).some((x) => x.id === 1); })()
expr | Deleting a missing recipe answers 404 | (async () => { const r = await $req("DELETE", "/recipes/1"); return r.status === 404 && r.json().error === "Recipe not found"; })()
expr | An unknown route answers 404 JSON | (async () => { const r = await $req("GET", "/menu/today"); return r.status === 404 && r.json().error === "Route not found"; })()
expr | Broken JSON in a POST answers 400 with the error handler's message | (async () => { const r = await $req("POST", "/recipes", { body: "{ title: oops", headers: { "content-type": "application/json" } }); return r.status === 400 && r.json().error === "Invalid request body"; })()
