---
title: Mastery — A Reusable Controlled Field
kind: mastery
xp: 45
gems: 10
---
=== theory
A reusable field should connect its label, input, help, and error while leaving data ownership with its parent. Spread only the props you deliberately support. Component tests should check both the accessibility relationships and the value/callback contract; looking correct is not sufficient.

Use Run to inspect the Preview and Console. Submit checks observable behavior on fresh renders; keep components pure and preserve the specified DOM contract. Explain why your change works before continuing.
=== task
Implement TextField({label,value,onChange,error=""}). Generate its input id with useId. Render a label, controlled input and optional role=alert error linked by aria-describedby; set aria-invalid from error. Call onChange with the new string, not the event. App owns a Name field and #value output.
=== hint
Start with the smallest state and the supplied props. Derive everything else during rendering. Exercise both the normal path and the failure or empty case in the Preview.
=== starter
import React, { useState } from "react";
function TextField({ label, value, onChange, error = "" }) {
  return <input value={value} readOnly aria-label={label} />;
}
function App() {
  const [name, setName] = useState("");
  return (
    <>
      <TextField label="Name" value={name} onChange={setName} />
      <p id="value">{name}</p>
    </>
  );
}
=== solution
import React, { useState, useId } from "react";
function TextField({ label, value, onChange, error = "" }) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id}>{label}</label>
      <input
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-invalid={!!error}
        aria-describedby={error ? id + "-error" : undefined}
      />
      {error && (
        <p id={id + "-error"} role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
function App() {
  const [name, setName] = useState("");
  return (
    <>
      <TextField label="Name" value={name} onChange={setName} />
      <p id="value">{name}</p>
    </>
  );
}
=== tests
expr | Parent receives a string | (await type("input","Ada"),text("#value")==="Ada" && $("label").htmlFor===$("input").id)
expr | Error is associated with the field | (await render(TextField,{label:"Email",value:"bad",onChange:()=>{},error:"Invalid email"}),$("input").getAttribute("aria-invalid")==="true" && $("input").getAttribute("aria-describedby")===$("[role=alert]").id && text("[role=alert]")==="Invalid email")
