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

=== quiz
? `format.js` has `export default function upper(t) { ... }`. Which import works?
+ `import shout from "./format.js";`
- `import { shout } from "./format.js";`
- `import default from "./format.js";`
> A default import has no braces and can use any local name.

? How do you import a named export `separator` under the local name `sep`?
- `import sep from "./format.js";`
- `import { sep = separator } from "./format.js";`
+ `import { separator as sep } from "./format.js";`
> Named imports are renamed with `as` inside the braces.

? Which line imports both the default and the named export?
- `import { upper, separator } from "./format.js";`
+ `import upper, { separator } from "./format.js";`
- `import { default upper }, separator from "./format.js";`
> The default import comes first without braces, then the named ones in braces.

? What happens with `import { upper } from "./format.js";` when `upper` is only the **default** export?
- It works the same as a default import
+ A `SyntaxError`: no export named `upper`
- `upper` is `undefined` but no error
> The default slot is separate from named exports, even if the function is called `upper`.
