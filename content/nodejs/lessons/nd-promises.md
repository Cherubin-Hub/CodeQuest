---
title: Promises with fs/promises
kind: theory_practice
---
=== theory
Nesting callbacks gets messy fast. A **promise** is an object standing in for a value that will arrive later. It either *fulfils* with a result or *rejects* with an error.

Node ships promise versions of the file functions in `node:fs/promises`. They take the same arguments, minus the callback:

```js
import { readFile } from "node:fs/promises";

readFile("tickets.json", "utf8")
  .then((text) => JSON.parse(text))
  .then((tickets) => console.log("Tickets sold:", tickets.length))
  .catch((err) => console.log("Something went wrong:", err.code));
```

- `.then(fn)` runs when the promise fulfils. Whatever `fn` returns is passed to the next `.then`, so steps line up in a flat chain.
- `.catch(fn)` runs if **any** step before it fails, whether the file is missing or the JSON is broken.

A function can return a promise chain too, and its caller adds its own `.then` and `.catch`.
=== task
The plant shop keeps its stock in `plants.json`. In `index.js`:

1. Write a function `loadPlants(file)` that **returns** a promise: read the file with `readFile` from `node:fs/promises` (with `"utf8"`) and use `.then` to turn the text into an array with `JSON.parse`.
2. Call `loadPlants("plants.json")` and, in a `.then`, print `Loaded <n> plants` followed by one line per plant: `<name>: $<price>`.
3. Add a `.catch` that prints `Could not load plants: <err.code>`.

Expected output:

```
Loaded 3 plants
Fern: $12
Snake Plant: $18
Pothos: $9
```

Use `.then`/`.catch` here, not `await` (that's next lesson).
=== hint
`return readFile(file, "utf8").then((text) => JSON.parse(text));` To print a dollar sign before a value in a template literal, write `$${plant.price}`.
=== setup
==> plants.json <==
[
  { "name": "Fern", "price": 12 },
  { "name": "Snake Plant", "price": 18 },
  { "name": "Pothos", "price": 9 }
]
=== starter
import { readFile } from "node:fs/promises";

function loadPlants(file) {
  // Return a promise that resolves to the parsed array
}

// Call loadPlants("plants.json") with .then and .catch
=== solution
import { readFile } from "node:fs/promises";

function loadPlants(file) {
  return readFile(file, "utf8").then((text) => JSON.parse(text));
}

loadPlants("plants.json")
  .then((plants) => {
    console.log(`Loaded ${plants.length} plants`);
    plants.forEach((plant) => console.log(`${plant.name}: $${plant.price}`));
  })
  .catch((err) => console.log(`Could not load plants: ${err.code}`));
=== tests
output | The plants are listed | Loaded 3 plants\nFern: $12\nSnake Plant: $18\nPothos: $9
expr | loadPlants returns a promise | typeof loadPlants === "function" && typeof loadPlants("plants.json")?.then === "function"
code | You used .then and .catch | /\.then\([\s\S]*\.catch\(/
nocode | You didn't use await yet | /\bawait\b/
