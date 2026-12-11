---
title: Cooperate with Cancellation
kind: theory_practice
---
=== theory
AbortController provides a signal that cooperating operations can inspect. Calling abort does not magically stop arbitrary work. Check `signal.aborted` before starting each unit and after awaiting work if you must avoid starting later units. This exercise cancels between tasks; it cannot interrupt an already running task.
=== task
Write async `runUntilAborted(tasks, signal)`. Run tasks sequentially, collecting results. Stop before starting a task if signal.aborted is true, returning results collected so far. Propagate task errors. Never start a task after an earlier one aborts the signal.
=== hint
Check signal.aborted immediately before each task. Await one task before considering the next.
=== starter
async function runUntilAborted(tasks, signal) {
  // Check before each unit of work.
}
=== solution
async function runUntilAborted(tasks, signal) {
    const results = [];
    for (const task of tasks) {
        if (signal.aborted)
            break;
        results.push(await task());
    }
    return results;
}
=== tests
expr | Does no work when already aborted | await (async()=>{const c=new AbortController();c.abort();let n=0;return (await runUntilAborted([()=>n++],c.signal)).length===0&&n===0;})()
expr | Stops between tasks | await (async()=>{const c=new AbortController();let called=false;const r=await runUntilAborted([async()=>{c.abort();return 1;},()=>{called=true;return 2;}],c.signal);return r.join()==="1"&&!called;})()
expr | Runs all tasks without cancellation | await (async()=>{const c=new AbortController();return (await runUntilAborted([async()=>2,async()=>4],c.signal)).join()==="2,4";})()
=== quiz
? What happens to a task that is already running when `controller.abort()` is called?
- It is stopped immediately
+ It keeps running; `abort()` only marks the signal, and code must check it
- It throws an `AbortError` at its current line
> Cancellation is cooperative: the signal becomes aborted, and work stops only where code checks `signal.aborted` or listens for the event.

? What does this print?
```js
const c = new AbortController();
console.log(c.signal.aborted);
c.abort();
console.log(c.signal.aborted);
```
- `true` then `true`
+ `false` then `true`
- `false` then `false`
> A fresh signal is not aborted. Calling `abort()` flips `signal.aborted` to `true`.

? Tasks A, B and C run one after another. B calls `abort()` while it runs and then returns a value. Which results should be returned?
- Only A's result
+ A's and B's results
- A's, B's and C's results
> B had already started, so its result is kept. The check before C sees the aborted signal, so C never starts.

? Where should the `signal.aborted` check go?
- Once, before the loop starts
- After all tasks finish
+ Immediately before starting each task
> A single check up front misses an abort that happens during a task. Checking before each task stops work between units.

? Why not start the tasks with `Promise.all(tasks.map(t => t()))`?
- `Promise.all` cannot handle async functions
+ It starts every task at once, so an abort can no longer prevent later tasks from starting
- It returns results in a random order
> `map` calls every task immediately. To be able to skip later tasks, each one must be started only after the previous one is awaited.
