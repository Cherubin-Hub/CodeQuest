---
title: Compose Small Functions
kind: theory_practice
---
=== theory
Composition builds a larger operation from small functions. A left-to-right pipe passes each result into the next function. Keeping steps pure makes each one independently testable and prevents hidden ordering dependencies. This lesson handles synchronous unary functions; async composition requires awaiting each step.
=== task
Write `pipe(...steps)` returning a function that applies steps left-to-right to its input. With no steps, return the input unchanged. Each call must start from its own input.
=== hint
Return a function that reduces the steps, using the caller input as the initial accumulator.
=== starter
function pipe(...steps) {
  // Return the composed function.
}
=== solution
function pipe(...steps) {
    return input => steps.reduce((value, step) => step(value), input);
}
=== tests
expr | Composes in left-to-right order | pipe(x=>x+2,x=>x*3)(4)===18
expr | Supports identity and repeated calls | pipe()(9)===9 && (()=>{const f=pipe(x=>x*2);return f(2)===4&&f(5)===10;})()
=== quiz
? With `add1 = x => x + 1` and `double = x => x * 2`, what should `pipe(add1, double)(3)` return?
- `7`
- `6`
+ `8`
> A left-to-right pipe runs `add1` first (4), then `double` (8). Right-to-left would give 7.

? What does this print?
```js
console.log(["a", "b", "c"].reduce((acc, s) => acc + s, ">"));
```
- `abc`
- `>a>b>c`
+ `>abc`
> `reduce` starts from the initial value and feeds each result into the next step.

? What should `pipe()(9)` return?
- `undefined`
+ `9`
- It should throw
> With no steps there is nothing to change, so the input comes back unchanged.

? What does this print?
```js
function badPipe(...steps) {
  let value;
  return input => {
    value = value ?? input;
    for (const step of steps) value = step(value);
    return value;
  };
}
const f = badPipe(x => x * 2);
console.log(f(2), f(5));
```
- `4 10`
- `4 4`
+ `4 8`
> The shared `value` survives between calls, so the second call ignores its input. Each call must start fresh.

? Why keep each step pure?
+ Each step can be tested alone, with no hidden ordering dependencies
- Pure functions run faster
- `pipe` cannot call impure functions
> A pure step depends only on its input, so the composition behaves predictably.
