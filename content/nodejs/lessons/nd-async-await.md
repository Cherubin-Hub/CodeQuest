---
title: Async and Await
kind: theory_practice
---
=== theory
`async`/`await` lets promise code read like normal top-to-bottom code. Inside an `async` function, `await` pauses that function until the promise settles, then hands you the value. If the promise rejects, `await` **throws**, so ordinary `try`/`catch` handles errors.

```js
import { readFile } from "node:fs/promises";
import { setTimeout as wait } from "node:timers/promises";

async function loadTrail(file) {
  try {
    const text = await readFile(file, "utf8");
    return JSON.parse(text);
  } catch (err) {
    console.log(`Skipping ${file}: ${err.code}`);
    return null;
  }
}

await wait(1500);
const trail = await loadTrail("ridge-loop.json");
```

Two Node treats here:

- **Top-level `await`**: in an ES module you can `await` right at the top of the file, no wrapper function needed.
- **`node:timers/promises`** has a `setTimeout` that returns a promise, perfect for pausing. Renaming it to `wait` keeps it apart from the global `setTimeout`.

An `async` function always returns a promise, even when you `return` a plain value.
=== task
A weather station saves hourly readings in `readings.json`. In `index.js`:

1. Write `async function loadReadings(file)` that awaits `readFile(file, "utf8")` and returns the parsed array. Wrap it in `try`/`catch`: on error print `No readings in <file>` and return an empty array `[]`.
2. At the top level, print `Contacting station...`, then `await wait(2000)` (the promise `setTimeout` from `node:timers/promises`, imported as `wait`).
3. Load `readings.json` and print `Average temperature: <avg>` (the mean of every `temp`).
4. Load `backup.json` (it doesn't exist) and print `Backup readings: <count>`.

Expected output:

```
Contacting station...
Average temperature: 14.5
No readings in backup.json
Backup readings: 0
```

Use `await`, not `.then`.
=== hint
Average: `readings.reduce((sum, r) => sum + r.temp, 0) / readings.length`.
=== setup
==> readings.json <==
[
  { "hour": 6, "temp": 12 },
  { "hour": 9, "temp": 15.5 },
  { "hour": 12, "temp": 13 },
  { "hour": 15, "temp": 17.5 }
]
=== starter
import { readFile } from "node:fs/promises";
import { setTimeout as wait } from "node:timers/promises";

// Write async function loadReadings(file) here

console.log("Contacting station...");
// Wait 2000 ms, then load both files and print the results
=== solution
import { readFile } from "node:fs/promises";
import { setTimeout as wait } from "node:timers/promises";

async function loadReadings(file) {
  try {
    const text = await readFile(file, "utf8");
    return JSON.parse(text);
  } catch (err) {
    console.log(`No readings in ${file}`);
    return [];
  }
}

console.log("Contacting station...");
await wait(2000);

const readings = await loadReadings("readings.json");
const average = readings.reduce((sum, r) => sum + r.temp, 0) / readings.length;
console.log(`Average temperature: ${average}`);

const backup = await loadReadings("backup.json");
console.log(`Backup readings: ${backup.length}`);
=== tests
output | The station report prints | Contacting station...\nAverage temperature: 14.5\nNo readings in backup.json\nBackup readings: 0
expr | loadReadings is an async function | typeof loadReadings === "function" && typeof loadReadings("readings.json")?.then === "function"
code | You awaited wait(2000) | /await\s+wait\(\s*2000\s*\)/
code | You used try/catch | /try\s*\{[\s\S]*catch/
nocode | You used await instead of .then | /\.then\(/
