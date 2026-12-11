---
title: Describe Updates with a Pure Reducer
kind: theory_practice
xp: 20
gems: 5
---
=== theory
A reducer receives the previous state and an action and returns the next state. It must not mutate its inputs, start requests, or read the DOM. Named actions describe what happened. Unknown actions can return the same state. This makes transitions testable without rendering a component.

Use Run to inspect the Preview and Console. Submit checks observable behavior on fresh renders; keep components pure and preserve the specified DOM contract. Explain why your change works before continuing.
=== task
Implement counterReducer(state, action). increment adds 1, reset returns 0, and unknown types preserve state. App dispatches these through useReducer; #count, #inc and #reset are supplied.
=== hint
Start with the smallest state and the supplied props. Derive everything else during rendering. Exercise both the normal path and the failure or empty case in the Preview.
=== starter
import React, { useReducer } from "react";
function counterReducer(state, action) {
  return state;
}
function App() {
  const [count, dispatch] = useReducer(counterReducer, 0);
  return (
    <>
      <p id="count">{count}</p>
      <button id="inc" onClick={() => dispatch({ type: "increment" })}>
        Add
      </button>
      <button id="reset" onClick={() => dispatch({ type: "reset" })}>
        Reset
      </button>
    </>
  );
}
=== solution
import React, { useReducer } from "react";
function counterReducer(state, action) {
  switch (action.type) {
    case "increment":
      return state + 1;
    case "reset":
      return 0;
    default:
      return state;
  }
}
function App() {
  const [count, dispatch] = useReducer(counterReducer, 0);
  return (
    <>
      <p id="count">{count}</p>
      <button id="inc" onClick={() => dispatch({ type: "increment" })}>
        Add
      </button>
      <button id="reset" onClick={() => dispatch({ type: "reset" })}>
        Reset
      </button>
    </>
  );
}
=== tests
expr | Pure transitions | counterReducer(4,{type:"increment"})===5 && counterReducer(8,{type:"reset"})===0 && counterReducer(3,{type:"unknown"})===3
expr | Dispatch updates the view | (await click("#inc"),await click("#inc"),text("#count")==="2") && (await click("#reset"),text("#count")==="0")
