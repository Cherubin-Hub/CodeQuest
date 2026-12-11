---
title: Regression — Rapid Adds Need Distinct IDs
kind: theory_practice
xp: 20
gems: 5
---
=== theory
Two events can occur within the same clock tick. Date.now alone is not a uniqueness guarantee. A regression test should recreate the failure and verify that updating one record does not update another. Choose an id strategy appropriate to ownership: a local monotonic ref works for one mounted list; distributed records need a server or suitable UUID strategy.

Use Run to inspect the Preview and Console. Submit checks observable behavior on fresh renders; keep components pure and preserve the specified DOM contract. Explain why your change works before continuing.
=== task
App has #add creating local tasks and .toggle buttons that mark one task Done. Replace Date.now ids with a useRef counter. Export makeLocalIdFactory() returning a function producing a distinct increasing integer on each call. App owns one such factory through a ref. Tests add twice while Date.now is fixed.
=== hint
Start with the smallest state and the supplied props. Derive everything else during rendering. Exercise both the normal path and the failure or empty case in the Preview.
=== starter
import React, { useState, useRef } from "react";
function makeLocalIdFactory() {
  return () => Date.now();
}
function App() {
  const factory = useRef(null);
  if (factory.current === null) factory.current = makeLocalIdFactory();
  const [items, setItems] = useState([]);
  return (
    <>
      <button
        id="add"
        onClick={() =>
          setItems((xs) => [...xs, { id: factory.current(), done: false }])
        }
      >
        Add
      </button>
      <ul>
        {items.map((item) => (
          <li key={item.id}>
            <button
              className="toggle"
              onClick={() =>
                setItems((xs) =>
                  xs.map((x) =>
                    x.id === item.id ? { ...x, done: !x.done } : x,
                  ),
                )
              }
            >
              {item.done ? "Done" : "Todo"}
            </button>
          </li>
        ))}
      </ul>
    </>
  );
}
=== solution
import React, { useState, useRef } from "react";
function makeLocalIdFactory() {
  let next = 1;
  return () => next++;
}
function App() {
  const factory = useRef(null);
  if (factory.current === null) factory.current = makeLocalIdFactory();
  const [items, setItems] = useState([]);
  return (
    <>
      <button
        id="add"
        onClick={() =>
          setItems((xs) => [...xs, { id: factory.current(), done: false }])
        }
      >
        Add
      </button>
      <ul>
        {items.map((item) => (
          <li key={item.id}>
            <button
              className="toggle"
              onClick={() =>
                setItems((xs) =>
                  xs.map((x) =>
                    x.id === item.id ? { ...x, done: !x.done } : x,
                  ),
                )
              }
            >
              {item.done ? "Done" : "Todo"}
            </button>
          </li>
        ))}
      </ul>
    </>
  );
}
=== tests
expr | Factory produces distinct increasing ids | (()=>{const next=makeLocalIdFactory();const a=next(),b=next();return Number.isInteger(a)&&b>a;})()
expr | One toggle affects one rapid addition | await (async()=>{const original=Date.now;Date.now=()=>123;try{await click("#add");await click("#add");await click("li:first-child .toggle");return text("li:first-child .toggle")==="Done" && text("li:nth-child(2) .toggle")==="Todo";}finally{Date.now=original;}})()
