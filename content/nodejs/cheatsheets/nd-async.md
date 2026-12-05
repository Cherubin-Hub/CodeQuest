## Event loop order
```js
setTimeout(() => console.log("4 timer"), 100);
setImmediate(() => console.log("3 immediate"));
process.nextTick(() => console.log("2 tick"));
console.log("1 sync");
```
| Runs | What |
|---|---|
| 1st | Synchronous code |
| 2nd | `process.nextTick` |
| 3rd | Promise callbacks |
| 4th | `setImmediate` |
| 5th | Timers, earliest due first |

## Error-first callbacks
```js
import fs from "node:fs";

fs.readFile("menu.txt", "utf8", (err, text) => {
  if (err) {
    console.log(err.code);
    return;
  }
  console.log(text);
});
```

## Promises
```js
import { readFile } from "node:fs/promises";

readFile("menu.json", "utf8")
  .then((text) => JSON.parse(text))
  .then((menu) => console.log(menu.length))
  .catch((err) => console.log(err.code));
```

## async / await
```js
import { setTimeout as wait } from "node:timers/promises";

async function load(file) {
  try {
    return JSON.parse(await readFile(file, "utf8"));
  } catch (err) {
    return [];
  }
}

await wait(1000);
const menu = await load("menu.json");
```
Top-level `await` works in ES modules.

## Run work in parallel
```js
const [a, b] = await Promise.all([load("a.json"), load("b.json")]);

const results = await Promise.allSettled(files.map(load));
results.forEach((r) => console.log(r.status));
```
| Method | If one fails |
|---|---|
| `Promise.all` | Rejects right away |
| `Promise.allSettled` | Waits for all, reports each |
