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
