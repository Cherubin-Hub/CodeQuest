---
title: Parallel Work with Promise.all
kind: theory_practice
---
=== theory
`await` one after another runs jobs **in sequence**: three 1-second jobs take 3 seconds. When the jobs don't depend on each other, start them all at once and wait for the group.

`Promise.all` takes an array of promises and resolves to an array of results, in the **same order** you passed them in:

```js
import { setTimeout as wait } from "node:timers/promises";

const [tea, toast, eggs] = await Promise.all([
  wait(1000, "tea"),
  wait(1000, "toast"),
  wait(1000, "eggs"),
]);
console.log(tea, toast, eggs); // after 1 second, not 3
```

The catch: if **any** promise rejects, `Promise.all` rejects straight away and you lose the other results.

`Promise.allSettled` waits for every promise, whatever happens, and gives you one report each:

```js
{ status: "fulfilled", value: ... }
{ status: "rejected", reason: err }
```

Use `all` when you need everything to succeed, `allSettled` when partial results are still useful.
=== task
A music festival keeps each stage's line-up in its own JSON file. In `index.js`:

1. Write `async function loadStage(file)` that reads the file (`readFile` from `node:fs/promises`, `"utf8"`) and returns the parsed array of acts.
2. Use **`Promise.all`** to load `main.json` and `forest.json` together, then print `Acts confirmed: <total>` (acts across both stages).
3. Use **`Promise.allSettled`** on the three files `main.json`, `forest.json` and `lake.json` (missing), then print one line per file, in that order:
   - `<file>: fulfilled`
   - `<file>: rejected (<reason.code>)`

Expected output:

```
Acts confirmed: 5
main.json: fulfilled
forest.json: fulfilled
lake.json: rejected (ENOENT)
```
=== hint
`const results = await Promise.allSettled(files.map(loadStage));` then loop with `results.forEach((r, i) => ...)` and use `files[i]` for the name.
=== setup
==> main.json <==
["The Tidewalkers", "Neon Orchard", "Paper Comets"]

==> forest.json <==
["Moss Choir", "Little Lanterns"]
=== starter
import { readFile } from "node:fs/promises";

async function loadStage(file) {
  // Read and parse the file
}

// 1. Promise.all for main.json and forest.json

// 2. Promise.allSettled for all three files
const files = ["main.json", "forest.json", "lake.json"];
=== solution
import { readFile } from "node:fs/promises";

async function loadStage(file) {
  const text = await readFile(file, "utf8");
  return JSON.parse(text);
}

const [main, forest] = await Promise.all([loadStage("main.json"), loadStage("forest.json")]);
console.log(`Acts confirmed: ${main.length + forest.length}`);

const files = ["main.json", "forest.json", "lake.json"];
const results = await Promise.allSettled(files.map(loadStage));
results.forEach((result, i) => {
  if (result.status === "fulfilled") {
    console.log(`${files[i]}: fulfilled`);
  } else {
    console.log(`${files[i]}: rejected (${result.reason.code})`);
  }
});
=== tests
output | The festival report prints | Acts confirmed: 5\nmain.json: fulfilled\nforest.json: fulfilled\nlake.json: rejected (ENOENT)
code | You used Promise.all | /Promise\.all\(/
code | You used Promise.allSettled | /Promise\.allSettled\(/
expr | loadStage is an async function | typeof loadStage === "function" && typeof loadStage("forest.json")?.then === "function"
