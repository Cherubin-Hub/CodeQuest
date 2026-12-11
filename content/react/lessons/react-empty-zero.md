---
title: Rendering Zero and Empty Results
kind: theory_practice
xp: 20
gems: 5
---
=== theory
The && operator returns one of its operands. In JSX, 0 && <p>...</p> evaluates to 0, which React renders. Convert counts to a boolean explicitly. Empty lists also need an explanation so users can distinguish no matches from an interface that failed to load.

Use Run to inspect the Preview and Console. Submit checks observable behavior on fresh renders; keep components pure and preserve the specified DOM contract. Explain why your change works before continuing.
=== task
App accepts items, defaulting to []. Render <p id="empty">No results</p> only for an empty list. For nonempty items render #count as N results and one li per string. Never render a bare 0.
=== hint
Start with the smallest state and the supplied props. Derive everything else during rendering. Exercise both the normal path and the failure or empty case in the Preview.
=== starter
import React from "react";
function App({ items = [] }) {
  return <div>{items.length && <p id="count">{items.length} results</p>}</div>;
}
=== solution
import React from "react";
function App({ items = [] }) {
  return (
    <div>
      {items.length === 0 ? (
        <p id="empty">No results</p>
      ) : (
        <p id="count">{items.length} results</p>
      )}
      <ul>
        {items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </div>
  );
}
=== tests
expr | Empty input is explained | text()==="No results" && $$("li").length===0
expr | Populated input renders all results | (await render(App,{items:["Ada","Lin"]}),text("#count")==="2 results" && $("#empty")===null && $$("li").length===2)
