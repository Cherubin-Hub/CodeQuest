---
title: Mastery — Undo with Immutable History
kind: mastery
xp: 45
gems: 10
---
=== theory
Undo is a state transition, not a DOM operation. Keep the current value and prior values together. Increment pushes the previous value; undo restores the last prior value and shortens history. Empty history must be a safe no-op. Redo and bounded histories are useful extensions after this contract is correct.

Use Run to inspect the Preview and Console. Submit checks observable behavior on fresh renders; keep components pure and preserve the specified DOM contract. Explain why your change works before continuing.
=== task
Implement historyReducer({value,past},action) for increment and undo. App starts {value:0,past:[]}. #inc adds one; #undo restores the previous value and is disabled when history is empty. Preserve reducer inputs.
=== hint
Start with the smallest state and the supplied props. Derive everything else during rendering. Exercise both the normal path and the failure or empty case in the Preview.
=== starter
import React, { useReducer } from "react";
function historyReducer(state, action) {
  return state;
}
function App() {
  const [state, dispatch] = useReducer(historyReducer, { value: 0, past: [] });
  return (
    <>
      <p id="value">{state.value}</p>
      <button id="inc" onClick={() => dispatch({ type: "increment" })}>
        Add
      </button>
      <button
        id="undo"
        disabled={!state.past.length}
        onClick={() => dispatch({ type: "undo" })}
      >
        Undo
      </button>
    </>
  );
}
=== solution
import React, { useReducer } from "react";
function historyReducer(state, action) {
  if (action.type === "increment")
    return { value: state.value + 1, past: [...state.past, state.value] };
  if (action.type === "undo" && state.past.length)
    return { value: state.past.at(-1), past: state.past.slice(0, -1) };
  return state;
}
function App() {
  const [state, dispatch] = useReducer(historyReducer, { value: 0, past: [] });
  return (
    <>
      <p id="value">{state.value}</p>
      <button id="inc" onClick={() => dispatch({ type: "increment" })}>
        Add
      </button>
      <button
        id="undo"
        disabled={!state.past.length}
        onClick={() => dispatch({ type: "undo" })}
      >
        Undo
      </button>
    </>
  );
}
=== tests
expr | Undo restores each snapshot | $("#undo").disabled && (await click("#inc"),await click("#inc"),await click("#undo"),text("#value")==="1") && (await click("#undo"),text("#value")==="0" && $("#undo").disabled)
expr | History input is not mutated | (()=>{const s={value:2,past:[0,1]};const n=historyReducer(s,{type:"increment"});return s.past.length===2 && n.past.join(",")==="0,1,2" && historyReducer({value:0,past:[]},{type:"undo"}).value===0;})()
