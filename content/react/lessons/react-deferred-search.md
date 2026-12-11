---
title: Keep Input Urgent with Deferred Results
kind: theory_practice
xp: 20
gems: 5
---
=== theory
useDeferredValue lets a slower part of the UI lag behind the latest value while the input stays responsive. It is not a fixed-duration debounce and does not reduce network requests by itself. The final results must converge to the current query. Memoizing a costly child may be needed to benefit from deferred rendering.

Use Run to inspect the Preview and Console. Submit checks observable behavior on fresh renders; keep components pure and preserve the specified DOM contract. Explain why your change works before continuing.
=== task
App has controlled #query and uses useDeferredValue(query) for filtering ["React","Redux","Vue"], case-insensitively. Display matching li elements, #empty No matches when none, and aria-busy on the list while query differs from deferredQuery.
=== hint
Start with the smallest state and the supplied props. Derive everything else during rendering. Exercise both the normal path and the failure or empty case in the Preview.
=== starter
import React, { useState } from "react";
function App() {
  const [query, setQuery] = useState("");
  return (
    <>
      <input
        id="query"
        aria-label="Search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
      />
      <ul>
        <li>React</li>
        <li>Redux</li>
        <li>Vue</li>
      </ul>
    </>
  );
}
=== solution
import React, { useState, useDeferredValue } from "react";
function App() {
  const [query, setQuery] = useState("");
  const deferredQuery = useDeferredValue(query);
  const items = ["React", "Redux", "Vue"].filter((x) =>
    x.toLowerCase().includes(deferredQuery.toLowerCase()),
  );
  return (
    <>
      <input
        id="query"
        aria-label="Search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
      />
      <ul aria-busy={query !== deferredQuery}>
        {items.map((x) => (
          <li key={x}>{x}</li>
        ))}
      </ul>
      {!items.length && <p id="empty">No matches</p>}
    </>
  );
}
=== tests
expr | Results converge to input | (await type("#query","REA"),await wait(40),$("#query").value==="REA" && $$("li").length===1 && text("li")==="React")
expr | Empty results are visible | (await type("#query","zz"),await wait(40),text("#empty")==="No matches")
code | Uses deferred rendering | /useDeferredValue\(query\)/
