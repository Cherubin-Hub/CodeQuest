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
