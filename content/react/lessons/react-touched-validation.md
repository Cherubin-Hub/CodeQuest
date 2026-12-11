---
title: Validate After Interaction
kind: theory_practice
xp: 20
gems: 5
---
=== theory
Displaying an error before the user has interacted can be distracting. Track whether a field was touched, but derive its validity from its current value. A change should immediately clear a resolved error. This is UI timing policy; it does not replace validation at the server boundary.

Use Run to inspect the Preview and Console. Submit checks observable behavior on fresh renders; keep components pure and preserve the specified DOM contract. Explain why your change works before continuing.
=== task
Implement EmailField with #email and a visible Email label. Show #error reading Include @ only after the input blurs and its value lacks @. Set aria-invalid accordingly. App renders EmailField. A valid edit clears the error.
=== hint
Start with the smallest state and the supplied props. Derive everything else during rendering. Exercise both the normal path and the failure or empty case in the Preview.
=== starter
import React, { useState } from "react";
function EmailField() {
  const [email, setEmail] = useState("");
  return (
    <>
      <label htmlFor="email">Email</label>
      <input
        id="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
      />
    </>
  );
}
function App() {
  return <EmailField />;
}
=== solution
import React, { useState } from "react";
function EmailField() {
  const [email, setEmail] = useState("");
  const [touched, setTouched] = useState(false);
  const invalid = touched && !email.includes("@");
  return (
    <>
      <label htmlFor="email">Email</label>
      <input
        id="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        onBlur={() => setTouched(true)}
        aria-invalid={invalid}
        aria-describedby={invalid ? "error" : undefined}
      />
      {invalid && (
        <p id="error" role="alert">
          Include @
        </p>
      )}
    </>
  );
}
function App() {
  return <EmailField />;
}
=== tests
expr | No error before interaction | $("#error")===null
expr | Blur reveals error and editing repairs it | await (async()=>{const el=$("#email");el.dispatchEvent(new window.FocusEvent("focusout",{bubbles:true}));await wait(30);const error=text("#error")==="Include @" && el.getAttribute("aria-invalid")==="true";await type("#email","ada@example.test");return error && $("#error")===null && el.getAttribute("aria-invalid")==="false";})()
