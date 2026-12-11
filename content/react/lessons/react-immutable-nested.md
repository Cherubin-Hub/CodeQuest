---
title: Copy Every Changed State Layer
kind: theory_practice
xp: 20
gems: 5
---
=== theory
A spread copies only one level. Mutating user.address.city still changes the original nested object, even after copying user. Copy each object on the path you change. This keeps previous render snapshots intact and makes state updates predictable.

Use Run to inspect the Preview and Console. Submit checks observable behavior on fresh renders; keep components pure and preserve the specified DOM contract. Explain why your change works before continuing.
=== task
Start with user {name:"Ada",address:{city:"Oslo",country:"NO"}}. #move changes city to Tokyo without changing name or country. Export a pure moveUser(user, city) helper and use it from the updater.
=== hint
Start with the smallest state and the supplied props. Derive everything else during rendering. Exercise both the normal path and the failure or empty case in the Preview.
=== starter
import React, { useState } from "react";
function moveUser(user, city) {
  return user;
}
function App() {
  const [user, setUser] = useState({
    name: "Ada",
    address: { city: "Oslo", country: "NO" },
  });
  return (
    <>
      <p>
        {user.name}: {user.address.city}, {user.address.country}
      </p>
      <button id="move" onClick={() => setUser((u) => moveUser(u, "Tokyo"))}>
        Move
      </button>
    </>
  );
}
=== solution
import React, { useState } from "react";
function moveUser(user, city) {
  return { ...user, address: { ...user.address, city } };
}
function App() {
  const [user, setUser] = useState({
    name: "Ada",
    address: { city: "Oslo", country: "NO" },
  });
  return (
    <>
      <p>
        {user.name}: {user.address.city}, {user.address.country}
      </p>
      <button id="move" onClick={() => setUser((u) => moveUser(u, "Tokyo"))}>
        Move
      </button>
    </>
  );
}
=== tests
expr | Preserves other fields | (await click("#move"),text("p")==="Ada: Tokyo, NO")
expr | Original nested object stays unchanged | (()=>{const u={name:"Lin",address:{city:"Rome",country:"IT"}};const v=moveUser(u,"Lima");return u.address.city==="Rome" && v!==u && v.address!==u.address && v.address.country==="IT";})()
