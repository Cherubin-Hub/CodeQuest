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
