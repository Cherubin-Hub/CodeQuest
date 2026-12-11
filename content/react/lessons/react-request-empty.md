---
title: Distinguish Empty Data from Loading
kind: theory_practice
xp: 20
gems: 5
---
=== theory
An empty successful response is not the same as a pending response. Model status separately from rows.length. Otherwise an empty result can leave a spinner running forever. Keep a meaningful message for every state, including a successful empty collection.

Use Run to inspect the Preview and Console. Submit checks observable behavior on fresh renders; keep components pure and preserve the specified DOM contract. Explain why your change works before continuing.
=== task
Implement Result({status,items=[]}). loading renders #message Loading; error renders Could not load; success with no items renders No matches; success with items renders Ready plus one li each. App renders a successful empty result.
=== hint
Start with the smallest state and the supplied props. Derive everything else during rendering. Exercise both the normal path and the failure or empty case in the Preview.
=== starter
import React from "react";
function Result({ status, items = [] }) {
  return <p id="message">Loading</p>;
}
function App() {
  return <Result status="success" items={[]} />;
}
=== solution
import React from "react";
function Result({ status, items = [] }) {
  const message =
    status === "loading"
      ? "Loading"
      : status === "error"
        ? "Could not load"
        : items.length
          ? "Ready"
          : "No matches";
  return (
    <>
      <p id="message" role="status">
        {message}
      </p>
      {status === "success" && (
        <ul>
          {items.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      )}
    </>
  );
}
function App() {
  return <Result status="success" items={[]} />;
}
=== tests
expr | Empty success is not a spinner | text("#message")==="No matches"
expr | All request states are distinct | (await render(Result,{status:"loading"}),text("#message")==="Loading") && (await render(Result,{status:"error"}),text("#message")==="Could not load") && (await render(Result,{status:"success",items:["A"]}),text("#message")==="Ready" && text("li")==="A")
