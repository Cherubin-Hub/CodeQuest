---
title: Mastery Challenge
kind: mastery
---
=== theory
Time to put the whole chapter to work! A city bike-rental service wants a morning report on its docking stations. Some stations answer quickly, one is offline, and nobody wants to wait for them one at a time.

You'll combine `async` functions, `await`, a simulated network delay from `node:timers/promises`, `Promise.allSettled` to check every station in parallel, and the promise version of `writeFile` to save a summary. No `...Sync` functions allowed: this report runs fully asynchronously.
=== task
`docks.txt` lists one station name per line. Each online station has a file `docks/<name>.json` like `{ "bikes": 7, "capacity": 12 }`. In `index.js`:

1. Write `async function checkDock(name)` that first does `await wait(100)` (pretend network ping), then reads `docks/<name>.json` and returns `{ name, bikes }`.
2. Read `docks.txt` with `readFile` from `node:fs/promises` and split it into names (trim the text first).
3. Check **all** stations in parallel with `Promise.allSettled`.
4. Print one line per station, in file order: `<name>: <bikes> bikes`, or `<name>: offline` if its check failed.
5. Print `Total bikes: <sum>` (online stations only).
6. Save `summary.json` with `writeFile`, formatted with `JSON.stringify(summary, null, 2)`, where `summary` is `{ "online": <count>, "offline": <count>, "totalBikes": <sum> }`. Then print `Summary saved`.

Expected output:

```
north: 7 bikes
harbor: 11 bikes
airport: offline
park: 4 bikes
Total bikes: 22
Summary saved
```
=== hint
Keep the names array and the settled results side by side: `results.forEach((r, i) => ...)` with `names[i]`. Count online and offline as you loop.
=== setup
==> docks.txt <==
north
harbor
airport
park

==> docks/north.json <==
{ "bikes": 7, "capacity": 12 }

==> docks/harbor.json <==
{ "bikes": 11, "capacity": 16 }

==> docks/park.json <==
{ "bikes": 4, "capacity": 10 }
=== starter
import { readFile, writeFile } from "node:fs/promises";
import { setTimeout as wait } from "node:timers/promises";

async function checkDock(name) {
  // Wait 100 ms, then read docks/<name>.json and return { name, bikes }
}

// Read docks.txt, check every station in parallel, print the report and save summary.json
=== solution
import { readFile, writeFile } from "node:fs/promises";
import { setTimeout as wait } from "node:timers/promises";

async function checkDock(name) {
  await wait(100);
  const text = await readFile(`docks/${name}.json`, "utf8");
  const { bikes } = JSON.parse(text);
  return { name, bikes };
}

const names = (await readFile("docks.txt", "utf8")).trim().split("\n");
const results = await Promise.allSettled(names.map((name) => checkDock(name)));

const summary = { online: 0, offline: 0, totalBikes: 0 };
results.forEach((result, i) => {
  if (result.status === "fulfilled") {
    console.log(`${names[i]}: ${result.value.bikes} bikes`);
    summary.online += 1;
    summary.totalBikes += result.value.bikes;
  } else {
    console.log(`${names[i]}: offline`);
    summary.offline += 1;
  }
});

console.log(`Total bikes: ${summary.totalBikes}`);
await writeFile("summary.json", JSON.stringify(summary, null, 2));
console.log("Summary saved");
=== tests
output | The dock report prints | north: 7 bikes\nharbor: 11 bikes\nairport: offline\npark: 4 bikes\nTotal bikes: 22\nSummary saved
expr | summary.json has the right numbers | (() => { const s = JSON.parse($file("summary.json")); return s.online === 3 && s.offline === 1 && s.totalBikes === 22; })()
expr | checkDock is an async function | typeof checkDock === "function" && typeof checkDock("park")?.then === "function"
code | You checked the stations with Promise.allSettled | /Promise\.allSettled\(/
nocode | No ...Sync functions | /Sync\(/
