---
title: Sequence Actions Against Previous State
kind: theory_practice
xp: 20
gems: 5
---
=== theory
useActionState passes each Action the prior result and queues its Actions. This can represent ordered stateful operations, but a UI still needs a policy for duplicate requests, failures and server idempotency. Calling dispatch outside a form action requires a Transition. An expected failure should return a result that allows later Actions to continue.

Use Run to inspect the Preview and Console. Submit checks observable behavior on fresh renders; keep components pure and preserve the specified DOM contract. Explain why your change works before continuing.
=== task
App accepts step(previousCount), default resolving previous+1. Use useActionState with {count:0,error:""}. #add dispatches inside startTransition. Success returns the awaited count and clears errors; rejection retains previous count and sets Could not update. #count and #error show those values. Queue two increments and verify no lost update.
=== hint
Start with the smallest state and the supplied props. Derive everything else during rendering. Exercise both the normal path and the failure or empty case in the Preview.
=== starter
import React from "react";
const defaultStep = (n) => Promise.resolve(n + 1);
function App({ step = defaultStep }) {
  return (
    <>
      <p id="count">0</p>
      <p id="error"></p>
      <button id="add">Add</button>
    </>
  );
}
=== solution
import React, { useActionState } from "react";
const defaultStep = (n) => Promise.resolve(n + 1);
function App({ step = defaultStep }) {
  const [state, dispatch] = useActionState(
    async (previous) => {
      try {
        return { count: await step(previous.count), error: "" };
      } catch {
        return { ...previous, error: "Could not update" };
      }
    },
    { count: 0, error: "" },
  );
  return (
    <>
      <p id="count">{state.count}</p>
      <p id="error" role="status">
        {state.error}
      </p>
      <button id="add" onClick={() => React.startTransition(() => dispatch())}>
        Add
      </button>
    </>
  );
}
=== tests
expr | Actions use the previous Action result | (await click("#add"),await click("#add"),await wait(40),text("#count")==="2")
expr | Failure preserves count and later action recovers | await (async()=>{let calls=0;await render(App,{step:n=>++calls===1?Promise.reject(new Error("offline")):Promise.resolve(n+1)});await click("#add");await wait(30);const failed=text("#count")==="0" && text("#error")==="Could not update";await click("#add");await wait(30);return failed && text("#count")==="1" && text("#error")==="";})()
