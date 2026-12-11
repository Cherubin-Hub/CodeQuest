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
