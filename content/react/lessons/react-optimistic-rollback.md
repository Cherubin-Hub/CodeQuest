---
title: Optimistic Feedback with Rollback
kind: theory_practice
xp: 20
gems: 5
---
=== theory
An optimistic update shows the expected result before confirmation. Keep confirmed state separate and perform optimistic updates inside an Action or Transition. If saving fails, the optimistic view must return to confirmed state and explain the failure. Disabling concurrent writes is one simple policy; more complex apps need request identities and conflict handling.

Use Run to inspect the Preview and Console. Submit checks observable behavior on fresh renders; keep components pure and preserve the specified DOM contract. Explain why your change works before continuing.
=== task
App accepts save(nextCount), resolving the confirmed count. Start confirmed count 0. #like runs an async Transition, optimistically adds 1 with useOptimistic, awaits save, then commits its result. While pending disable #like. Rejection rolls back and shows #error Could not save. Display the optimistic value in #count.
=== hint
Start with the smallest state and the supplied props. Derive everything else during rendering. Exercise both the normal path and the failure or empty case in the Preview.
=== starter
import React, { useState } from "react";
const defaultSave = (n) => Promise.resolve(n);
function App({ save = defaultSave }) {
  const [count, setCount] = useState(0);
  return (
    <>
      <p id="count">{count}</p>
      <button id="like">Like</button>
    </>
  );
}
=== solution
import React, { useState, useTransition, useOptimistic } from "react";
const defaultSave = (n) => Promise.resolve(n);
function App({ save = defaultSave }) {
  const [count, setCount] = useState(0);
  const [optimistic, addOptimistic] = useOptimistic(
    count,
    (current, delta) => current + delta,
  );
  const [pending, start] = useTransition();
  const [error, setError] = useState("");
  function like() {
    setError("");
    start(async () => {
      addOptimistic(1);
      try {
        const next = await save(count + 1);
        start(() => setCount(next));
      } catch {
        start(() => setError("Could not save"));
      }
    });
  }
  return (
    <>
      <p id="count">{optimistic}</p>
      <button id="like" disabled={pending} onClick={like}>
        Like
      </button>
      {error && (
        <p id="error" role="alert">
          {error}
        </p>
      )}
    </>
  );
}
=== tests
expr | Optimistic value is visible before confirmation | await (async()=>{let finish;await render(App,{save:n=>new Promise(r=>{finish=()=>r(n);})});await click("#like");const pending=text("#count")==="1" && $("#like").disabled;finish();await wait(50);return pending && text("#count")==="1" && !$("#like").disabled;})()
expr | Failure reverts to confirmed state | await (async()=>{let reject;await render(App,{save:()=>new Promise((resolve,no)=>{reject=no;})});await click("#like");const optimistic=text("#count")==="1";reject(new Error("offline"));await wait(50);return optimistic && text("#count")==="0" && text("#error")==="Could not save";})()
