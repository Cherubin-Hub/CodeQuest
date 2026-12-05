## A sync JSON store
```js
// store.js
import fs from "node:fs";

const FILE = "data/items.json";

export function loadItems() {
  return JSON.parse(fs.readFileSync(FILE, "utf8"));
}

export function saveItems(items) {
  fs.writeFileSync(FILE, JSON.stringify(items, null, 2));
}
```

## An async JSON store
```js
import fs from "node:fs/promises";

export async function loadItems() {
  return JSON.parse(await fs.readFile(FILE, "utf8"));
}

export async function saveItems(items) {
  await fs.writeFile(FILE, JSON.stringify(items, null, 2));
}
```

## Async route handlers
```js
app.post("/items", async (req, res) => {
  const items = await loadItems();
  items.push(req.body);
  await saveItems(items);
  res.status(201).json(req.body);
});
```
In Express 5, an error thrown in an async handler goes to the error handler.

## When the file is missing
```js
try {
  return JSON.parse(await fs.readFile(FILE, "utf8"));
} catch (err) {
  if (err.code === "ENOENT") return [];
  throw err;
}
```

## The next id
```js
const id = Math.max(0, ...items.map((i) => i.id)) + 1;
```

## .env and a config module
```bash
PORT=4000
APP_NAME=Greenhouse
```
```js
// config.js
process.loadEnvFile();

export const config = {
  port: Number(process.env.PORT) || 3000,
  name: process.env.APP_NAME ?? "My app",
};
```
| Fact | Detail |
|---|---|
| Values from `.env` | always strings |
| Missing variable | `undefined` |
| `.env` in git | no, keep it out |

## fetch (built into Node)
```js
const res = await fetch("http://localhost:3000/items");
const items = await res.json();

const created = await fetch("http://localhost:3000/items", {
  method: "POST",
  headers: { "content-type": "application/json" },
  body: JSON.stringify({ name: "Kettle" }),
});
console.log(created.status);
```
