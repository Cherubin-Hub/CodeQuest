## Load data at startup
```js
import fs from "node:fs";

const DATA_FILE = "data/recipes.json";
const recipes = JSON.parse(fs.readFileSync(DATA_FILE, "utf8"));
```
Reading once before `app.listen` is fine: no requests are waiting yet.

## Save after a change
```js
function saveRecipes() {
  fs.writeFileSync(DATA_FILE, JSON.stringify(recipes, null, 2));
}
```

## Validate types, not just presence
```js
if (typeof title !== "string" || !title || typeof minutes !== "number" || minutes <= 0) {
  return res.status(400).json({ error: "title and minutes are required" });
}
const safeTags = Array.isArray(tags) ? tags : [];
```

## Optional filters
```js
let results = recipes;
if (req.query.tag) {
  results = results.filter((r) => r.tags.includes(req.query.tag));
}
if (req.query.maxMinutes) {
  results = results.filter((r) => r.minutes <= Number(req.query.maxMinutes));
}
res.json(results);
```

## The end of the app
```js
app.use((req, res) => {
  res.status(404).json({ error: "Route not found" });
});

app.use((err, req, res, next) => {
  const status = err.status || 500;
  res.status(status).json({ error: status < 500 ? "Invalid request body" : "Something went wrong" });
});
```
| Order | What |
|---|---|
| 1 | `express.json()` and other middleware |
| 2 | routes |
| 3 | 404 catch-all |
| 4 | error handler (4 parameters) |
