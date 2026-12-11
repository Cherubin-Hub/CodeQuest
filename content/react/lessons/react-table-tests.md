---
title: Write Boundary Test Cases
kind: theory_practice
xp: 20
gems: 5
---
=== theory
A good test suite covers valid input, boundaries and invalid input. Testing only the sample in the task can leave obvious defects unnoticed. Table-driven cases make the contract visible and let the same assertions exercise multiple implementations. In a real repository, use a test runner and assertion library; this lab practices the cases themselves.

Use Run to inspect the Preview and Console. Submit checks observable behavior on fresh renders; keep components pure and preserve the specified DOM contract. Explain why your change works before continuing.
=== task
Implement checkSeatRule(candidate), returning true only when candidate returns true for 1 and 10 and false for 0,11,2.5 and NaN. A candidate returning truthy nonbooleans must fail. App shows Verified for a correct seat predicate in #result.
=== hint
Start with the smallest state and the supplied props. Derive everything else during rendering. Exercise both the normal path and the failure or empty case in the Preview.
=== starter
import React from "react";
function checkSeatRule(candidate) {
  return true;
}
function App() {
  return (
    <p id="result">
      {checkSeatRule((n) => Number.isInteger(n) && n >= 1 && n <= 10)
        ? "Verified"
        : "Failed"}
    </p>
  );
}
=== solution
import React from "react";
function checkSeatRule(candidate) {
  return [
    [1, true],
    [10, true],
    [0, false],
    [11, false],
    [2.5, false],
    [NaN, false],
  ].every(([input, expected]) => candidate(input) === expected);
}
function App() {
  return (
    <p id="result">
      {checkSeatRule((n) => Number.isInteger(n) && n >= 1 && n <= 10)
        ? "Verified"
        : "Failed"}
    </p>
  );
}
=== tests
expr | Accepts correct behavior | checkSeatRule(n=>Number.isInteger(n)&&n>=1&&n<=10)===true
expr | Rejects plausible buggy implementations | [()=>true,()=>false,n=>n>=1&&n<=10,n=>Number.isInteger(n)&&n>1&&n<=10,n=>Number.isInteger(n)&&n>=1&&n<10,()=>1].every(f=>checkSeatRule(f)===false)
