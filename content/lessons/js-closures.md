---
title: Private State with a Closure
kind: theory_practice
---
=== theory
A closure is a function that retains access to variables from the scope where it was created. A factory can return functions that share private state. `function makeCounter(){ let n=0; return () => ++n; }` gives every factory call its own counter. The state survives after the factory returns without becoming global.
=== task
Write `createCounter(start = 0)` returning an object with `increment()` (add one and return the new count) and `value()` (return the current count). Separate counters must remain independent.
=== hint
Declare count inside createCounter and return methods that close over it. Do not use a global counter.
=== starter
function createCounter(start = 0) {
  // Keep the count in this function scope.
}
=== solution
function createCounter(start = 0) {
    let count = start;
    return { increment() {
            return ++count;
        }, value() {
            return count;
        } };
}
=== tests
expr | Tracks increments and starting value | (() => { const c=createCounter(4); return c.value()===4 && c.increment()===5 && c.value()===5; })()
expr | Keeps instances independent | (() => { const a=createCounter(),b=createCounter(); a.increment(); return a.value()===1 && b.value()===0; })()
