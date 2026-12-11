---
title: Share State and Dispatch Deliberately
kind: theory_practice
xp: 20
gems: 5
---
=== theory
A reducer can own shared state while context exposes that state and dispatch to descendants. Keep the provider responsible for updates and make consumer contracts explicit. Splitting state and dispatch contexts can help avoid sending changing state to components that only dispatch, but measure before optimizing.

Use Run to inspect the Preview and Console. Submit checks observable behavior on fresh renders; keep components pure and preserve the specified DOM contract. Explain why your change works before continuing.
=== task
App owns useReducer with increment actions. Provide {count,dispatch} through CountContext. Count reads #count; Increment reads dispatch and renders #inc. Neither receives count or dispatch through props. Two clicks must show 2.
=== hint
Start with the smallest state and the supplied props. Derive everything else during rendering. Exercise both the normal path and the failure or empty case in the Preview.
=== starter
import React, { createContext } from "react";
const CountContext = createContext(null);
function Count() {
  return <p id="count">0</p>;
}
function Increment() {
  return <button id="inc">Add</button>;
}
function App() {
  return (
    <>
      <Count />
      <Increment />
    </>
  );
}
=== solution
import React, { useReducer, createContext, useContext } from "react";
const CountContext = createContext(null);
function Count() {
  return <p id="count">{useContext(CountContext).count}</p>;
}
function Increment() {
  const { dispatch } = useContext(CountContext);
  return (
    <button id="inc" onClick={() => dispatch({ type: "increment" })}>
      Add
    </button>
  );
}
function App() {
  const [count, dispatch] = useReducer(
    (s, a) => (a.type === "increment" ? s + 1 : s),
    0,
  );
  return (
    <CountContext.Provider value={{ count, dispatch }}>
      <Count />
      <Increment />
    </CountContext.Provider>
  );
}
=== tests
expr | Shared dispatch updates consumer | (await click("#inc"),await click("#inc"),text("#count")==="2")
