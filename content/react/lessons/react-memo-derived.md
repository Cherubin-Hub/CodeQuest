---
title: Memoize an Expensive Calculation
kind: theory_practice
xp: 20
gems: 5
---
=== theory
useMemo can reuse a calculation while its dependencies are unchanged. It is an optimization, not semantic storage: code must remain correct if React recalculates it. Measure first; memoizing trivial values everywhere adds complexity. React Compiler can automate many optimizations in configured applications; this sandbox does not enable it.

Use Run to inspect the Preview and Console. Submit checks observable behavior on fresh renders; keep components pure and preserve the specified DOM contract. Explain why your change works before continuing.
=== task
App receives stable items (default [2,3]) and calculate (default sum). Use useMemo to calculate total from [items,calculate]. #unrelated increments unrelated state without recalculating. #total displays the result. Tests count injected calculation calls rather than wall-clock time.
=== hint
Start with the smallest state and the supplied props. Derive everything else during rendering. Exercise both the normal path and the failure or empty case in the Preview.
=== starter
import React, { useState } from "react";
const defaultItems = [2, 3];
const sum = (xs) => xs.reduce((a, b) => a + b, 0);
function App({ items = defaultItems, calculate = sum }) {
  const [clicks, setClicks] = useState(0);
  const total = calculate(items);
  return (
    <>
      <p id="total">{total}</p>
      <button id="unrelated" onClick={() => setClicks((n) => n + 1)}>
        {clicks}
      </button>
    </>
  );
}
=== solution
import React, { useState, useMemo } from "react";
const defaultItems = [2, 3];
const sum = (xs) => xs.reduce((a, b) => a + b, 0);
function App({ items = defaultItems, calculate = sum }) {
  const [clicks, setClicks] = useState(0);
  const total = useMemo(() => calculate(items), [items, calculate]);
  return (
    <>
      <p id="total">{total}</p>
      <button id="unrelated" onClick={() => setClicks((n) => n + 1)}>
        {clicks}
      </button>
    </>
  );
}
=== tests
expr | Unrelated state does not repeat calculation | await (async()=>{let calls=0;await render(App,{items:[4,5],calculate:xs=>{calls++;return xs.reduce((a,b)=>a+b,0);}});const before=calls;await click("#unrelated");return text("#total")==="9" && calls===before;})()
