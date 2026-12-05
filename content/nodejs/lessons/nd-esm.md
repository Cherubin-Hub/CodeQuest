---
title: ES modules
kind: theory_practice
---
=== theory
Modern JavaScript has its own module syntax, **ES modules**, and Node supports it fully. Instead of `module.exports` and `require`, you use `export` and `import`.

There are two kinds of export:

- **Named exports**: put `export` in front of a declaration. Import them inside braces, using the same names.
- **One default export** per file: `export default`. Import it without braces, under any name you like.

```js
// rooms.js
export const OPENING_HOUR = 9;
export function isOpen(hour) {
  return hour >= OPENING_HOUR;
}
export default function roomName(n) {
  return `Reading Room ${n}`;
}
```

```js
// index.js
import roomName, { OPENING_HOUR, isOpen } from "./rooms.js";
console.log(roomName(2), OPENING_HOUR, isOpen(8));
```

```
Reading Room 2 9 false
```

In Node, relative imports must include the **file extension**: write `"./rooms.js"`, not `"./rooms"`. Node 24 notices the `import`/`export` keywords and treats the file as an ES module automatically. From now on, CodeQuest lessons use ES modules.
=== task
The library's helpers live in `books.js`.

1. In `books.js`, make `MAX_LOANS` and `canBorrow` **named** exports, and `shelfLabel` the **default** export.
2. In `index.js`, import all three with a single `import` line from `"./books.js"`.
3. Print these four lines:

```
B4: The Quiet Orchard
Loan limit: 3
true
false
```

Line 1 is `shelfLabel("The Quiet Orchard", "B4")`, line 2 uses `MAX_LOANS` in a template literal, and lines 3 and 4 are `canBorrow(2)` and `canBorrow(3)`.
=== hint
`import shelfLabel, { MAX_LOANS, canBorrow } from "./books.js";` brings in the default first, then the named exports in braces.
=== starter
==> index.js <==
// Import shelfLabel (default), MAX_LOANS and canBorrow from books.js
// Then print the four lines

==> books.js <==
const MAX_LOANS = 3;

function canBorrow(currentLoans) {
  return currentLoans < MAX_LOANS;
}

function shelfLabel(title, shelf) {
  return `${shelf}: ${title}`;
}
=== solution
==> index.js <==
import shelfLabel, { MAX_LOANS, canBorrow } from "./books.js";

console.log(shelfLabel("The Quiet Orchard", "B4"));
console.log(`Loan limit: ${MAX_LOANS}`);
console.log(canBorrow(2));
console.log(canBorrow(3));

==> books.js <==
export const MAX_LOANS = 3;

export function canBorrow(currentLoans) {
  return currentLoans < MAX_LOANS;
}

export default function shelfLabel(title, shelf) {
  return `${shelf}: ${title}`;
}
=== tests
output | The program prints the four lines | B4: The Quiet Orchard\nLoan limit: 3\ntrue\nfalse
expr | shelfLabel is the default export | $exports("books.js").default("Maps", "A1") === "A1: Maps"
expr | MAX_LOANS and canBorrow are named exports | $exports("books.js").MAX_LOANS === 3 && $exports("books.js").canBorrow(0) === true
code | index.js imports from "./books.js" | /import\s+\w+\s*,\s*\{[^}]*\}\s*from\s*["']\.\/books\.js["']/
nocode | You used import instead of require | /require\(/
