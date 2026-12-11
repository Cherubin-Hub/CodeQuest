---
title: Find, some & every
kind: theory_practice
---
=== theory
`find` returns the first matching item or `undefined`. `some` asks whether at least one item matches; `every` asks whether all items match. An empty array has no counterexample, so `every` returns true on it. Combine that behavior with an explicit length check when a business rule requires at least one item.
=== task
Write `inspectTasks(tasks)` returning `{ firstOpen, hasUrgent, allDone }`. `firstOpen` is the first task with `done === false` or null; `hasUrgent` checks any task with `urgent === true`; `allDone` is true only for a nonempty list where every task is done.
=== hint
Use find with a null fallback, some for urgency, and a nonempty check before every for completion.
=== starter
function inspectTasks(tasks) {
  // Return a summary object.
}
=== solution
function inspectTasks(tasks) {
    return { firstOpen: tasks.find(t => !t.done) ?? null, hasUrgent: tasks.some(t => t.urgent === true), allDone: tasks.length > 0 && tasks.every(t => t.done === true) };
}
=== tests
expr | Finds first open task and urgency | (() => { const r=inspectTasks([{id:1,done:true},{id:2,done:false,urgent:true},{id:3,done:false}]); return r.firstOpen.id===2 && r.hasUrgent && !r.allDone; })()
expr | Handles empty and completed lists | inspectTasks([]).firstOpen===null && !inspectTasks([]).allDone && inspectTasks([{done:true}]).allDone
