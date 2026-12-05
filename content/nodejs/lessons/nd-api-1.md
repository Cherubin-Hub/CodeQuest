---
title: Step 1: Serve the Recipes
kind: theory_practice
xp: 15
---
=== theory
Welcome to your next project: a **Recipe API** for a family recipe box! Over four steps you will build an Express server that lists recipes, accepts new ones, filters them and handles errors properly.

The recipes already live in `data/recipes.json`. Each one looks like this:

```json
{ "id": 2, "title": "Green Pea Soup", "minutes": 25, "tags": ["vegetarian", "soup"] }
```

The server reads the file **once at startup** into an array, then answers requests from memory, which is quick. Reading it with `readFileSync` before `app.listen` is fine: nobody is waiting yet. Start with the two read routes every REST API has.
=== task
1. Read `data/recipes.json` once at startup (with `node:fs`) and parse it into a `recipes` array.
2. `GET /recipes` responds with the whole array.
3. `GET /recipes/:id` responds with that recipe, or status `404` and `{ "error": "Recipe not found" }`.
=== hint
`const recipes = JSON.parse(fs.readFileSync(DATA_FILE, "utf8"));` near the top, then the same `find()` + 404 pattern as in the REST chapter.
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
// Step 1: read DATA_FILE into a recipes array

const app = express();
app.use(express.json());

// Step 1: add GET /recipes and GET /recipes/:id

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
  res.json(recipes);
});

app.get("/recipes/:id", (req, res) => {
  const recipe = recipes.find((r) => r.id === Number(req.params.id));
  if (!recipe) {
    return res.status(404).json({ error: "Recipe not found" });
  }
  res.json(recipe);
});

app.listen(3000, () => {
  console.log("Recipe API ready on port 3000");
});
=== tests
expr | recipes holds the 4 recipes from the file | Array.isArray(recipes) && recipes.length === 4
expr | GET /recipes returns all 4 recipes | (await $req("GET", "/recipes")).json().length === 4
expr | GET /recipes/3 returns Chili Bean Tacos | (await $req("GET", "/recipes/3")).json().title === "Chili Bean Tacos"
expr | GET /recipes/50 answers 404 with the error | (async () => { const r = await $req("GET", "/recipes/50"); return r.status === 404 && r.json().error === "Recipe not found"; })()
