---
title: Module scope and caching
kind: theory_practice
---
=== theory
Each module has its **own scope**. A variable declared at the top of `counter.js` is not visible in `index.js` unless it is exported. That keeps files from accidentally overwriting each other's variables, and lets a module hide its internal state behind functions.

A module's code also **runs only once**. The first `import` runs the file; later imports, from any file, get the same cached module. So a value inside it is shared by everyone who imports it:

```js
// tickets.js
let sold = 0;
console.log("Ticket desk open");
export function sell() {
  sold += 1;
  return sold;
}
```

If both `index.js` and `shop.js` import `tickets.js`, "Ticket desk open" prints once and both files add to the same `sold`.

Modules also know **where they live**. In an ES module, `import.meta.dirname` is the folder of the current file (`__dirname` is the CommonJS equivalent). It is useful for finding files next to your code, whatever folder `node` was started from.
=== task
The museum counts visitors across modules.

1. `counter.js` keeps `visitors` private. Finish `addVisitor()` (add 1 and return the new total) and export a `getCount()` function that returns `visitors`. Do **not** export `visitors` itself.
2. In `gallery.js`, finish `enterGallery(name)`: call `addVisitor()` and print `<name> entered (visitor #<n>)`.
3. In `index.js`, print `Museum folder: ` followed by `import.meta.dirname`, then call `enterGallery("Ada")` and `enterGallery("Grace")`, then print `Total visitors: ` and the result of `getCount()`.

Expected output (note "Counter ready" appears once):

```
Counter ready
Museum folder: /app
Ada entered (visitor #1)
Grace entered (visitor #2)
Total visitors: 2
```
=== hint
Imports run before the rest of `index.js`, which is why "Counter ready" comes first. Import `getCount` from `"./counter.js"` in `index.js`.
=== starter
==> index.js <==
import { enterGallery } from "./gallery.js";

// Print the museum folder, let Ada and Grace in, then print the total

==> counter.js <==
let visitors = 0;
console.log("Counter ready");

export function addVisitor() {
  // Add one visitor and return the new total
}

// Export a getCount function

==> gallery.js <==
import { addVisitor } from "./counter.js";

export function enterGallery(name) {
  // Count the visitor and print the message
}
=== solution
==> index.js <==
import { enterGallery } from "./gallery.js";
import { getCount } from "./counter.js";

console.log(`Museum folder: ${import.meta.dirname}`);
enterGallery("Ada");
enterGallery("Grace");
console.log(`Total visitors: ${getCount()}`);

==> counter.js <==
let visitors = 0;
console.log("Counter ready");

export function addVisitor() {
  visitors += 1;
  return visitors;
}

export function getCount() {
  return visitors;
}

==> gallery.js <==
import { addVisitor } from "./counter.js";

export function enterGallery(name) {
  const n = addVisitor();
  console.log(`${name} entered (visitor #${n})`);
}
=== tests
output | The program prints the five lines | Counter ready\nMuseum folder: /app\nAda entered (visitor #1)\nGrace entered (visitor #2)\nTotal visitors: 2
expr | counter.js ran only once | $logs().filter((l) => l === "Counter ready").length === 1
expr | visitors stays private and getCount is exported | $exports("counter.js").visitors === undefined && typeof $exports("counter.js").getCount === "function"
code | You used import.meta.dirname | /import\.meta\.dirname/
