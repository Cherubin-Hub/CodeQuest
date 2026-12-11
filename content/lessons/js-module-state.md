---
title: Understand Module Evaluation and Shared State
kind: theory_practice
---
=== theory
A module is evaluated once per loader instance and its exports are cached. Importing the same module through two consumers shares its module-level state. This can be useful for one service, but it can also cause surprising coupling. Use factories when callers need independent instances. Every lesson run gets a fresh module cache.
=== task
counter.js exports increment() using a module-local counter starting at 0. first.js and second.js each import and re-export it as next. index.js exports pair() returning [first.next(),second.next()]. Consecutive calls must continue the shared count.
=== hint
Both consumers must import the same counter module instead of declaring separate counts.
=== starter
==> counter.js <==
// Shared counter.
==> first.js <==
// Re-export next.
==> second.js <==
// Re-export next.
==> index.js <==
// Export pair.
=== setup
{"runtime":"modules"}
=== solution
==> counter.js <==
let count=0;export function increment(){return ++count;}
==> first.js <==
export {increment as next} from "./counter.js";
==> second.js <==
export {increment as next} from "./counter.js";
==> index.js <==
import {next as first} from "./first.js";import {next as second} from "./second.js";export function pair(){return [first(),second()];}
=== tests
expr | Shares state across imports without re-evaluation | entry.pair().join()==="1,2"&&entry.pair().join()==="3,4"

=== quiz
? Two files both import `increment` from `counter.js`, which keeps `let n = 0` at the top. How many times does `counter.js` run?
+ Once; both importers share the same module
- Once per importing file
- Every time `increment()` is called
> Modules are evaluated once per loader and cached, so the module-level state is shared.

? `first.js` and `second.js` both re-export `counter.js`'s `increment` as `next`. What does `[first.next(), second.next(), first.next()]` give on a fresh run?
- `[ 1, 1, 2 ]`
+ `[ 1, 2, 3 ]`
- `[ 1, 1, 1 ]`
> Both names point to the same function and the same `n`, so the count continues.

? When should you use a factory instead of module-level state?
- Never; module state is always better
+ When each caller needs its own independent instance
- When the module is imported only once
> Shared module state couples all importers. A factory gives each caller its own state.

? Which re-exports `increment` under the name `next`?
- `export increment as next;`
+ `export { increment as next } from "./counter.js";`
- `import { next } from "./counter.js";`
> `export { ... as ... } from` re-exports an import under a new name.
