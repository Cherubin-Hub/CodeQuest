---
title: Mastery Challenge
kind: mastery
---
=== theory
Time to put modules to work! Moonfield Fest needs a program that prints the day's lineup in running order. You will write your own module with named and default exports, load JSON data with `fs`, use a built-in module, and find out where your code lives. Everything you need was covered in this chapter.
=== task
The lineup is in `data/lineup.json` (read-only). Build the program across two files.

**`festival.js`** (ES module):
- named export `FESTIVAL` with the value `"Moonfield Fest"`
- named export `formatAct(act)` returning `"<HH>:00 <stage> - <name>"`, where the hour has two digits (`9` becomes `"09"`), e.g. `"09:00 Main - Static Bloom"`
- default export `byStart(acts)` returning a **new** array sorted by `start`, earliest first (do not change the original array)

**`index.js`**:
1. Import `fs` and `os` with the `node:` prefix, and your exports from `"./festival.js"`.
2. Read and parse `data/lineup.json`.
3. Print `Moonfield Fest lineup (3 acts)` using `FESTIVAL` and the array length.
4. Print the sorted, formatted acts with **one** `console.log`, joined by `os.EOL`.
5. Print `Generated in ` followed by `import.meta.dirname`.

Expected output:

```
Moonfield Fest lineup (3 acts)
09:00 Main - Static Bloom
18:00 Grove - Copper Kites
21:00 Main - The Night Owls
Generated in /app
```
=== hint
`String(act.start).padStart(2, "0")` pads the hour. `[...acts].sort((a, b) => a.start - b.start)` sorts a copy.
=== setup
==> data/lineup.json <==
[
  { "name": "The Night Owls", "stage": "Main", "start": 21 },
  { "name": "Copper Kites", "stage": "Grove", "start": 18 },
  { "name": "Static Bloom", "stage": "Main", "start": 9 }
]
=== starter
==> index.js <==
// 1. Import fs, os and your festival.js exports
// 2. Load data/lineup.json
// 3. Print the header, the sorted acts and the folder

==> festival.js <==
export const FESTIVAL = "Moonfield Fest";

export function formatAct(act) {
  // "09:00 Main - Static Bloom"
}

// Default export: byStart(acts)
=== solution
==> index.js <==
import fs from "node:fs";
import os from "node:os";
import byStart, { FESTIVAL, formatAct } from "./festival.js";

const acts = JSON.parse(fs.readFileSync("data/lineup.json", "utf8"));

console.log(`${FESTIVAL} lineup (${acts.length} acts)`);
console.log(byStart(acts).map(formatAct).join(os.EOL));
console.log(`Generated in ${import.meta.dirname}`);

==> festival.js <==
export const FESTIVAL = "Moonfield Fest";

export function formatAct(act) {
  const hour = String(act.start).padStart(2, "0");
  return `${hour}:00 ${act.stage} - ${act.name}`;
}

export default function byStart(acts) {
  return [...acts].sort((a, b) => a.start - b.start);
}
=== tests
output | The program prints the lineup | Moonfield Fest lineup (3 acts)\n09:00 Main - Static Bloom\n18:00 Grove - Copper Kites\n21:00 Main - The Night Owls\nGenerated in /app
expr | formatAct pads the hour | $exports("festival.js").formatAct({ name: "Echo", stage: "Tent", start: 7 }) === "07:00 Tent - Echo"
expr | The default export sorts a copy | (() => { const list = [{ start: 5 }, { start: 2 }]; const sorted = $exports("festival.js").default(list); return sorted[0].start === 2 && list[0].start === 5; })()
code | You imported fs and os with the node: prefix | /["']node:fs["'][\s\S]*["']node:os["']|["']node:os["'][\s\S]*["']node:fs["']/
code | You joined the acts with os.EOL | /os\.EOL/
