---
title: Project Data Before Sending It to the Client
kind: theory_practice
xp: 20
gems: 5
---
=== theory
Server Components can access trusted server resources; interactive client components must receive only the data they need. Props crossing that boundary become visible to the user. Project explicit public fields instead of sending database records containing secrets. This exercise tests that projection in the browser; it does not execute a Server Component.

Use Run to inspect the Preview and Console. Submit checks observable behavior on fresh renders; keep components pure and preserve the specified DOM contract. Explain why your change works before continuing.
=== task
Implement toClientUser(record): return null unless record has a string id and displayName; otherwise return only {id,displayName}. Discard email, passwordHash, accessToken and all other fields. UserBadge({user}) renders displayName or Guest. App projects an Ada record before rendering the badge.
=== hint
Start with the smallest state and the supplied props. Derive everything else during rendering. Exercise both the normal path and the failure or empty case in the Preview.
=== starter
import React from "react";
function toClientUser(record) {
  return record;
}
function UserBadge({ user }) {
  return <p id="user">{user?.displayName ?? "Guest"}</p>;
}
function App() {
  return (
    <UserBadge
      user={toClientUser({
        id: "a",
        displayName: "Ada",
        accessToken: "private",
      })}
    />
  );
}
=== solution
import React from "react";
function toClientUser(record) {
  if (
    !record ||
    typeof record.id !== "string" ||
    typeof record.displayName !== "string"
  )
    return null;
  return { id: record.id, displayName: record.displayName };
}
function UserBadge({ user }) {
  return <p id="user">{user?.displayName ?? "Guest"}</p>;
}
function App() {
  return (
    <UserBadge
      user={toClientUser({
        id: "a",
        displayName: "Ada",
        accessToken: "private",
      })}
    />
  );
}
=== tests
expr | Only public fields cross the boundary | (()=>{const input={id:"a",displayName:"Ada",accessToken:"private",passwordHash:"secret"};const output=toClientUser(input);return Object.keys(output).sort().join(",")==="displayName,id" && output!==input && input.accessToken==="private";})()
expr | Invalid records become Guest | toClientUser(null)===null && toClientUser({id:3,displayName:"A"})===null && (await render(UserBadge,{user:null}),text("#user")==="Guest")
