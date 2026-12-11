---
title: Resolve an Eventual Value
kind: theory_practice
---
=== theory
A Promise represents a future success or failure. `Promise.resolve(value)` produces a fulfilled Promise; `.then` receives its value. A Promise is not the value itself. These lessons run in an async function, so you may use top-level `await` to explore results. Network access remains disabled; later exercises accept injected asynchronous functions.
=== task
Write `loadGreeting(name)` returning a Promise that fulfills with `Hello, <name>!`. It must be a Promise for every input.
=== hint
Wrap the computed greeting with Promise.resolve, or return it from an async function.
=== starter
function loadGreeting(name) {
  // Return an eventual greeting.
}
=== solution
function loadGreeting(name) {
    return Promise.resolve(`Hello, ${name}!`);
}
=== tests
expr | Returns a Promise | loadGreeting("Ada") instanceof Promise
expr | Resolves using each name | (await loadGreeting("Ada"))==="Hello, Ada!" && (await loadGreeting("Bo"))==="Hello, Bo!"
