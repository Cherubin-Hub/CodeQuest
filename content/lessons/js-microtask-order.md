---
title: Observe Microtask Ordering
kind: theory_practice
---
=== theory
JavaScript runs the current synchronous work to completion. Reactions scheduled with `.then` run afterward as microtasks. An async function runs synchronously until its first await; the continuation resumes later. `await Promise.resolve()` yields to already queued Promise reactions. This explains why logs around an await do not always appear together.
=== task
Write async `traceOrder()` returning an array. Push `start` synchronously, schedule a Promise reaction that pushes `microtask`, push `end` synchronously, await that reaction, then return the array. The array must be `start, end, microtask` in that order.
=== hint
Save the Promise returned by then, push the synchronous end marker, then await the saved Promise.
=== starter
async function traceOrder() {
  // Schedule work and observe its order.
}
=== solution
async function traceOrder() {
    const trace = [];
    trace.push("start");
    const pending = Promise.resolve().then(() => trace.push("microtask"));
    trace.push("end");
    await pending;
    return trace;
}
=== tests
code | Schedules a Promise reaction | /[.]then[(]/
code | Awaits the scheduled work | /await/
expr | Returns the observed sequence | JSON.stringify(await traceOrder())==='["start","end","microtask"]'
expr | Each call has its own trace | await (async()=>{const a=await traceOrder(),b=await traceOrder();return a!==b&&a.length===3&&b.length===3;})()

=== quiz
? What does this print?
```js
const log = [];
log.push("A");
Promise.resolve().then(() => log.push("B"));
log.push("C");
await null;
console.log(log.join(""));
```
- `ABC`
+ `ACB`
- `CAB`
> Synchronous code finishes first; the `then` reaction runs afterward as a microtask.

? What does this print?
```js
const log = [];
async function run() {
  log.push("1");
  await null;
  log.push("3");
}
const done = run();
log.push("2");
await done;
console.log(log.join(""));
```
+ `123`
- `132`
- `213`
> An async function runs synchronously until its first `await`, then resumes later.

? Which runs first?
- A `setTimeout(fn, 0)` callback
+ A `.then` reaction on an already resolved Promise
- They run in random order
> Microtasks (Promise reactions) run before timer callbacks.

? Why save the Promise returned by `.then(...)` in a variable?
- To cancel it later
+ So you can `await` it and know its reaction has finished
- `then` won't run unless saved
> Awaiting that Promise waits exactly until the scheduled reaction is done.
