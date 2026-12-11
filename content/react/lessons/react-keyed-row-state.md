---
title: Keep Row State with Stable Keys
kind: theory_practice
xp: 20
gems: 5
---
=== theory
When a row has local state, a stable key keeps that state attached to the same record during reordering. Array indices describe positions, not records. A list can look correct until a user edits a row and then changes the order; include that sequence in your regression checks.

Use Run to inspect the Preview and Console. Submit checks observable behavior on fresh renders; keep components pure and preserve the specified DOM contract. Explain why your change works before continuing.
=== task
Row({item}) owns a draft initialized from item.name. App starts a/Ada then b/Lin and #reverse reverses the array. Use item.id as each Row key. Each input has data-id and aria-label from the item id. Editing a to Augusta then reversing must keep Augusta with a.
=== hint
Start with the smallest state and the supplied props. Derive everything else during rendering. Exercise both the normal path and the failure or empty case in the Preview.
=== starter
import React, { useState } from "react";
function Row({ item }) {
  const [draft, setDraft] = useState(item.name);
  return (
    <li>
      <input
        data-id={item.id}
        aria-label={item.id}
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
      />
    </li>
  );
}
function App() {
  const [items, setItems] = useState([
    { id: "a", name: "Ada" },
    { id: "b", name: "Lin" },
  ]);
  return (
    <>
      <button id="reverse" onClick={() => setItems((xs) => [...xs].reverse())}>
        Reverse
      </button>
      <ul>
        {items.map((item, index) => (
          <Row key={index} item={item} />
        ))}
      </ul>
    </>
  );
}
=== solution
import React, { useState } from "react";
function Row({ item }) {
  const [draft, setDraft] = useState(item.name);
  return (
    <li>
      <input
        data-id={item.id}
        aria-label={item.id}
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
      />
    </li>
  );
}
function App() {
  const [items, setItems] = useState([
    { id: "a", name: "Ada" },
    { id: "b", name: "Lin" },
  ]);
  return (
    <>
      <button id="reverse" onClick={() => setItems((xs) => [...xs].reverse())}>
        Reverse
      </button>
      <ul>
        {items.map((item) => (
          <Row key={item.id} item={item} />
        ))}
      </ul>
    </>
  );
}
=== tests
expr | Draft follows record through reordering | (await type("input[data-id=a]","Augusta"),await click("#reverse"),$("input[data-id=a]").value==="Augusta" && $("li:first-child input").getAttribute("data-id")==="b" && $("input[data-id=b]").value==="Lin")
