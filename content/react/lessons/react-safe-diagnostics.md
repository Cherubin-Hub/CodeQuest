---
title: Report Failures without Leaking User Data
kind: theory_practice
xp: 20
gems: 5
---
=== theory
Diagnostic events should answer a specific operational question while excluding private content, access tokens and raw request bodies. Prefer an allowlist of known event fields and codes. Error messages and stacks may contain sensitive details; use a trusted reporting pipeline with a reviewed privacy policy rather than logging every object.

Use Run to inspect the Preview and Console. Submit checks observable behavior on fresh renders; keep components pure and preserve the specified DOM contract. Explain why your change works before continuing.
=== task
Implement diagnostic(operation,error) returning only {operation,code}. Allowed operations are load/save, otherwise unknown. Allowed error.code values are OFFLINE/FORBIDDEN/INVALID, otherwise UNKNOWN. Do not include message, stack, token, user data or extra fields. App #report shows JSON of a safe save failure in #event.
=== hint
Start with the smallest state and the supplied props. Derive everything else during rendering. Exercise both the normal path and the failure or empty case in the Preview.
=== starter
import React, { useState } from "react";
function diagnostic(operation, error) {
  return { operation, error };
}
function App() {
  const [event, setEvent] = useState("");
  return (
    <>
      <button
        id="report"
        onClick={() =>
          setEvent(
            JSON.stringify(
              diagnostic("save", {
                code: "OFFLINE",
                message: "private form content",
              }),
            ),
          )
        }
      >
        Report
      </button>
      <pre id="event">{event}</pre>
    </>
  );
}
=== solution
import React, { useState } from "react";
function diagnostic(operation, error) {
  return {
    operation: ["load", "save"].includes(operation) ? operation : "unknown",
    code: ["OFFLINE", "FORBIDDEN", "INVALID"].includes(error?.code)
      ? error.code
      : "UNKNOWN",
  };
}
function App() {
  const [event, setEvent] = useState("");
  return (
    <>
      <button
        id="report"
        onClick={() =>
          setEvent(
            JSON.stringify(
              diagnostic("save", {
                code: "OFFLINE",
                message: "private form content",
              }),
            ),
          )
        }
      >
        Report
      </button>
      <pre id="event">{event}</pre>
    </>
  );
}
=== tests
expr | Reports only known safe fields | (()=>{const event=diagnostic("save",{code:"OFFLINE",message:"secret",token:"private"});return Object.keys(event).sort().join(",")==="code,operation" && event.operation==="save" && event.code==="OFFLINE" && !JSON.stringify(event).includes("secret");})()
expr | Unknown values are normalized | diagnostic("private document",null).operation==="unknown" && diagnostic("load",{code:"raw secret"}).code==="UNKNOWN"
