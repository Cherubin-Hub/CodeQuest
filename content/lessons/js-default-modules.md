---
title: Use Default Exports and Import Aliases
kind: theory_practice
---
=== theory
A default export has one default slot and can be imported under a local name without braces. Named exports can be renamed with as. Avoid exporting everything from every file: expose a small API and keep implementation details private. This lab makes you use both forms rather than assuming their syntax is interchangeable.
=== task
format.js must default-export a function upper(text) and named-export separator with value " | ". In index.js import them and export joinLabels(a,b) returning uppercase labels joined by separator.
=== hint
Default import has no braces; the named import can use as.
=== starter
==> format.js <==
// Default function and named separator.
==> index.js <==
// Import and export joinLabels.
=== setup
{"runtime":"modules"}
=== solution
==> format.js <==
export default function upper(text){return text.toUpperCase();}
export const separator=" | ";
==> index.js <==
import upper,{separator as divider} from "./format.js";
export function joinLabels(a,b){return upper(a)+divider+upper(b);}
=== tests
expr | Combines default and named imports | entry.joinLabels("tea","coffee")==="TEA | COFFEE"&&entry.joinLabels("a","b")==="A | B"
