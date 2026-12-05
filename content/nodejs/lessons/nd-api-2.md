---
title: Step 2: Add and Save Recipes
kind: theory_practice
xp: 15
---
=== theory
Now cooks can share their own recipes. A new recipe must be checked before it is trusted, then saved so it survives a restart.

A good habit is a tiny `saveRecipes()` helper that writes the whole array back to the file. The setup file is a normal file in the folder, so your program is allowed to overwrite it:

```js
function saveRecipes() {
  fs.writeFileSync(DATA_FILE, JSON.stringify(recipes, null, 2));
}
```

For validation, check the **type** as well as presence: `typeof minutes === "number"` rejects `"twenty"`, and `minutes > 0` rejects zero. Optional fields get a safe default, like an empty `tags` array.
=== task
Add `POST /recipes`:

1. `title` must be a non-empty string and `minutes` a number greater than 0. Otherwise respond `400` with `{ "error": "title and minutes are required" }`.
2. `tags` is optional: use it if it is an array, otherwise `[]`.
3. Create `{ id, title, minutes, tags }` with `id` = highest id + 1, push it, save the array to `data/recipes.json` with `JSON.stringify(recipes, null, 2)`, and respond `201` with the new recipe.
=== hint
`if (typeof title !== "string" || !title || typeof minutes !== "number" || minutes <= 0) { ... }` and `Array.isArray(tags) ? tags : []`.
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
  res.json(recipes);
});

app.get("/recipes/:id", (req, res) => {
  const recipe = recipes.find((r) => r.id === Number(req.params.id));
  if (!recipe) {
    return res.status(404).json({ error: "Recipe not found" });
  }
  res.json(recipe);
});

// Step 2: add a saveRecipes() helper and POST /recipes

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
expr | POST /recipes answers 201 with id 5 and default tags | (async () => { const r = await $req("POST", "/recipes", { body: { title: "Garlic Flatbread", minutes: 20 } }); const d = r.json(); return r.status === 201 && d.id === 5 && d.minutes === 20 && Array.isArray(d.tags) && d.tags.length === 0; })()
expr | The new recipe is saved to data/recipes.json | JSON.parse($file("data/recipes.json")).some((r) => r.title === "Garlic Flatbread")
expr | Missing or invalid minutes answers 400 | (async () => { const a = await $req("POST", "/recipes", { body: { title: "Toast" } }); const b = await $req("POST", "/recipes", { body: { title: "Toast", minutes: "ten" } }); return a.status === 400 && b.status === 400 && a.json().error === "title and minutes are required"; })()
expr | An empty title answers 400 | (await $req("POST", "/recipes", { body: { title: "", minutes: 10 } })).status === 400
expr | GET /recipes still works and lists the new recipe | (await $req("GET", "/recipes")).json().length === 5
