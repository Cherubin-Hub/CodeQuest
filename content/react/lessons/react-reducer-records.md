---
title: Reducer Actions with Payloads
kind: theory_practice
xp: 20
gems: 5
---
=== theory
An action can carry data such as an item id. Store the minimal domain state and keep filtering and totals as derived values. Return new arrays and objects for changed items; retain unaffected item references. A reducer is especially useful when several event handlers change the same collection.

Use Run to inspect the Preview and Console. Submit checks observable behavior on fresh renders; keep components pure and preserve the specified DOM contract. Explain why your change works before continuing.
=== task
Implement taskReducer for add {id,title}, toggle {id}, and remove {id}; new tasks have done:false. Unknown actions return the original array. App starts empty and adds a task through #add. Test the pure reducer with more than one task.
=== hint
Start with the smallest state and the supplied props. Derive everything else during rendering. Exercise both the normal path and the failure or empty case in the Preview.
=== starter
import React, { useReducer } from "react";
function taskReducer(state, action) {
  return state;
}
function App() {
  const [tasks, dispatch] = useReducer(taskReducer, []);
  return (
    <>
      <button
        id="add"
        onClick={() => dispatch({ type: "add", id: "a", title: "Read" })}
      >
        Add
      </button>
      <p id="count">{tasks.length}</p>
    </>
  );
}
=== solution
import React, { useReducer } from "react";
function taskReducer(state, action) {
  switch (action.type) {
    case "add":
      return [...state, { id: action.id, title: action.title, done: false }];
    case "toggle":
      return state.map((t) =>
        t.id === action.id ? { ...t, done: !t.done } : t,
      );
    case "remove":
      return state.filter((t) => t.id !== action.id);
    default:
      return state;
  }
}
function App() {
  const [tasks, dispatch] = useReducer(taskReducer, []);
  return (
    <>
      <button
        id="add"
        onClick={() => dispatch({ type: "add", id: "a", title: "Read" })}
      >
        Add
      </button>
      <p id="count">{tasks.length}</p>
    </>
  );
}
=== tests
expr | Adds and removes by id | (()=>{const a=taskReducer([],{type:"add",id:"a",title:"Read"});return a[0].title==="Read" && a[0].done===false && taskReducer(a,{type:"remove",id:"a"}).length===0;})()
expr | Does not mutate other tasks | (()=>{const a=[{id:"a",done:false},{id:"b",done:false}];const b=taskReducer(a,{type:"toggle",id:"b"});return !a[1].done && b[1].done && b[0]===a[0] && taskReducer(a,{type:"unknown"})===a;})()
expr | Connects actions to UI | (await click("#add"),text("#count")==="1")
