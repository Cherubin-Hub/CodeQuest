---
title: Export and Import Named Functions
kind: theory_practice
---
=== theory
Modules make dependencies explicit and keep internal names out of unrelated files. A named export is imported with braces using its exported name. Relative paths are resolved from the importing file, not the project root. In these labs, index.js is the entry file and tests read its exported API through entry.
=== task
In money.js export centsToText(cents), returning dollars with two decimals and a leading $. In index.js import it and export receipt(cents), returning Total: followed by a space and the formatted amount.
=== hint
Export a named formatter from money.js, then import it with braces.
=== starter
==> money.js <==
// Export centsToText here.
==> index.js <==
// Import the formatter and export receipt.
=== setup
{"runtime":"modules"}
=== solution
==> money.js <==
export function centsToText(cents){return "$"+(cents/100).toFixed(2);}
==> index.js <==
import {centsToText} from "./money.js";
export function receipt(cents){return "Total: "+centsToText(cents);}
=== tests
expr | Connects exported functions | entry.receipt(125)==="Total: $1.25"&&entry.receipt(0)==="Total: $0.00"

=== quiz
? `money.js` has `export function centsToText(c) { ... }`. Which import works?
- `import centsToText from "./money.js";`
+ `import { centsToText } from "./money.js";`
- `import { CentsToText } from "./money.js";`
> Named exports are imported with braces, using the exact exported name.

? A relative path like `"./money.js"` is resolved from…
- The project root
+ The folder of the file that has the `import`
- The folder where Node was started
> Relative imports are relative to the importing file.

? What does `(1234 / 100).toFixed(2)` return?
- `12.34`
+ `"12.34"`
- `"1234.00"`
> `toFixed` returns a **string** with exactly that many decimals.

? What does `(12.5).toFixed(2)` return?
+ `"12.50"`
- `"12.5"`
- `"13.00"`
> `toFixed(2)` pads to two decimals.
