---
title: Step 3: Filter by Tag and Time
kind: theory_practice
xp: 15
---
=== theory
A recipe box gets hard to browse as it grows. Hungry cooks want questions like "something vegetarian in under 30 minutes?". Two query options on `GET /recipes` answer that:

```
GET /recipes?tag=vegetarian&maxMinutes=30
```

Start from the full array and apply each filter only when its option is present. `includes()` checks whether a recipe's `tags` array has the tag, and `maxMinutes` must be turned into a number before comparing:

```js
if (req.query.tag) {
  results = results.filter((r) => r.tags.includes(req.query.tag));
}
```

With no options, the route behaves exactly as before.
=== task
Update `GET /recipes`:

1. `?tag=` keeps only recipes whose `tags` array includes that tag.
2. `?maxMinutes=` keeps only recipes with `minutes` less than or equal to that number.
3. Both can be used together. With neither, respond with every recipe as before.
=== hint
`let results = recipes;` then two `if` blocks, then `res.json(results)`. Use `Number(req.query.maxMinutes)`.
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
  // Step 3: filter by ?tag= and ?maxMinutes=
  res.json(recipes);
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

app.listen(3000, () => {
  console.log("Recipe API ready on port 3000");
});
=== tests
expr | ?tag=vegetarian returns the 3 vegetarian recipes | (async () => { const list = (await $req("GET", "/recipes?tag=vegetarian")).json(); return list.length === 3 && list.every((r) => r.tags.includes("vegetarian")); })()
expr | ?maxMinutes=30 returns the 3 recipes of 30 minutes or less | (async () => { const list = (await $req("GET", "/recipes?maxMinutes=30")).json(); return list.length === 3 && list.every((r) => r.minutes <= 30); })()
expr | ?tag=vegetarian&maxMinutes=25 returns soup and oats | (async () => { const list = (await $req("GET", "/recipes?tag=vegetarian&maxMinutes=25")).json(); return list.length === 2 && list.map((r) => r.id).join(",") === "2,4"; })()
expr | With no options all 4 recipes come back | (await $req("GET", "/recipes")).json().length === 4
