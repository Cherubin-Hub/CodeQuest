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

=== quiz
? What does `console.log(Promise.resolve(5))` print?
- `5`
+ `Promise { 5 }`
- `undefined`
> A Promise is not the value itself; you need `.then` or `await` to get `5`.

? How do you get the value of `Promise.resolve(5)`?
+ `await Promise.resolve(5)` or `.then(v => ...)`
- `Promise.resolve(5).value`
- `Number(Promise.resolve(5))`
> `then` receives the fulfilled value, and `await` unwraps it.

? What does an `async function` return?
- Whatever value you `return`
+ Always a Promise
- `undefined`
> The returned value becomes the fulfillment value of the Promise.

? What does `typeof Promise.resolve(5)` give?
- `"promise"`
- `"number"`
+ `"object"`
> Promises are objects; they wrap a future value.
