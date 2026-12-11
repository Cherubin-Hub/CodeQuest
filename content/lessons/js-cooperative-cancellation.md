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
