---
title: Avoid Impossible State Combinations
kind: theory_practice
xp: 20
gems: 5
---
=== theory
Separate isLoading, hasError, and isSuccess booleans can accidentally all become true. A single status value makes mutually exclusive states explicit. Keep data and error details beside that status. Think through which events are allowed in each state before adding JSX.

Use Run to inspect the Preview and Console. Submit checks observable behavior on fresh renders; keep components pure and preserve the specified DOM contract. Explain why your change works before continuing.
=== task
Use status starting idle. #load changes it to loading, #fail to error, and #retry to loading again. Render exactly one #status paragraph. The error message is Could not load; loading is Loading; idle is Ready. Show Retry only during error.
=== hint
Start with the smallest state and the supplied props. Derive everything else during rendering. Exercise both the normal path and the failure or empty case in the Preview.
=== starter
import React from "react";
function App() {
  return <p id="status">Ready</p>;
}
=== solution
import React, { useState } from "react";
function App() {
  const [status, setStatus] = useState("idle");
  return (
    <>
      <p id="status">
        {status === "idle"
          ? "Ready"
          : status === "loading"
            ? "Loading"
            : "Could not load"}
      </p>
      <button id="load" onClick={() => setStatus("loading")}>
        Load
      </button>
      <button id="fail" onClick={() => setStatus("error")}>
        Simulate failure
      </button>
      {status === "error" && (
        <button id="retry" onClick={() => setStatus("loading")}>
          Retry
        </button>
      )}
    </>
  );
}
=== tests
expr | Transitions through failure and retry | text("#status")==="Ready" && $("#retry")===null && (await click("#load"),text("#status")==="Loading") && (await click("#fail"),text("#status")==="Could not load") && (await click("#retry"),text("#status")==="Loading" && $("#retry")===null)
