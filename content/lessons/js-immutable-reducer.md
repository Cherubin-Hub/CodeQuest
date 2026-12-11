---
title: Model Explicit State Transitions
kind: theory_practice
---
=== theory
A reducer computes the next state from a previous state and an action. It should not mutate either input. Returning the same state for an unknown action gives callers a useful identity signal. Returning a new outer object while replacing only changed branches preserves references for unaffected records and makes changes easier to inspect.
=== task
Write `tasksReducer(state,action)`, where state is an array of `{id,title,done}`. `add` with action.task appends a copied record, ignoring duplicate IDs. `toggle` flips done for action.id, preserving other record references. Missing IDs and unknown actions return the original state. Do not mutate either input.
=== hint
Detect no-ops first. Copy only the matching task on toggle; copy the incoming task when adding it.
=== starter
function tasksReducer(state,action) {
  // Explicit add and toggle transitions.
}
=== solution
function tasksReducer(state, action) {
    if (action.type === "add") {
        if (state.some(t => t.id === action.task.id))
            return state;
        return [...state, { ...action.task }];
    }
    if (action.type === "toggle") {
        if (!state.some(t => t.id === action.id))
            return state;
        return state.map(t => t.id === action.id ? { ...t, done: !t.done } : t);
    }
    return state;
}
=== tests
expr | Copies added data and ignores duplicates | (()=>{const task={id:1,title:"A",done:false},a=tasksReducer([],{type:"add",task});task.title="Changed";return a[0].title==="A"&&tasksReducer(a,{type:"add",task})===a;})()
expr | Changes only the matched branch | (()=>{const a=[{id:1,done:false},{id:2,done:true}],b=tasksReducer(a,{type:"toggle",id:1});return b!==a&&b[0]!==a[0]&&b[0].done&&a[0].done===false&&b[1]===a[1];})()
expr | Preserves identity for no-ops | (()=>{const a=[];return tasksReducer(a,{type:"unknown"})===a&&tasksReducer(a,{type:"toggle",id:3})===a;})()
=== quiz
? What does this print?
```js
const state = [{ id: 1, done: false }];
const next = state;
next[0].done = true;
console.log(state[0].done, next === state);
```
- `false false`
- `true false`
+ `true true`
> Assigning `next = state` copies a reference. Changing `next` mutates the original state.

? What does this print?
```js
const a = [{ id: 1, title: "A" }, { id: 2, title: "B" }];
const b = a.map(t => (t.id === 2 ? { ...t, title: "Z" } : t));
console.log(b[0] === a[0], b[1] === a[1], a[1].title);
```
- `false false Z`
- `true false Z`
+ `true false B`
> Only the changed record is a new object; the untouched record keeps its reference, and the input stays unchanged.

? What should the reducer return for an unknown action?
- A copy of the state
+ The same state object
- `undefined`
> Returning the original reference tells callers that nothing changed.

? What does this print?
```js
const task = { id: 1, tags: ["x"] };
const copy = { ...task };
copy.tags.push("y");
console.log(task.tags.length);
```
- `1`
- `0`
+ `2`
> Spread makes a shallow copy. Nested arrays and objects are still shared.

? Which expression adds `task` to `state` without mutating it?
+ `[...state, task]`
- `state.push(task)`
- `state.unshift(task)`
> `push` and `unshift` change the original array. Spreading builds a new one.
