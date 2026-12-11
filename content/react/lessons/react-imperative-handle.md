---
title: Expose a Narrow Imperative API
kind: theory_practice
xp: 20
gems: 5
---
=== theory
Refs are an escape hatch for operations such as focus. In React 19, function components can receive ref as a prop. useImperativeHandle can expose focus and clear without exposing the whole DOM node. Prefer declarative props for data flow; do not turn every component operation into an imperative method.

Use Run to inspect the Preview and Console. Submit checks observable behavior on fresh renders; keep components pure and preserve the specified DOM contract. Explain why your change works before continuing.
=== task
SearchBox({ref}) owns its controlled input #query. Expose focus() and clear() using useImperativeHandle. App #focus and #clear invoke those methods through a ref. clear empties the input and focuses it. Keep the DOM input ref private.
=== hint
Start with the smallest state and the supplied props. Derive everything else during rendering. Exercise both the normal path and the failure or empty case in the Preview.
=== starter
import React, { useState, useRef } from "react";
function SearchBox({ ref }) {
  const [query, setQuery] = useState("");
  return (
    <input
      id="query"
      aria-label="Search"
      value={query}
      onChange={(e) => setQuery(e.target.value)}
    />
  );
}
function App() {
  const search = useRef(null);
  return (
    <>
      <SearchBox ref={search} />
      <button id="focus" onClick={() => search.current?.focus()}>
        Focus
      </button>
      <button id="clear" onClick={() => search.current?.clear()}>
        Clear
      </button>
    </>
  );
}
=== solution
import React, { useState, useRef, useImperativeHandle } from "react";
function SearchBox({ ref }) {
  const [query, setQuery] = useState("");
  const input = useRef(null);
  useImperativeHandle(
    ref,
    () => ({
      focus() {
        input.current.focus();
      },
      clear() {
        setQuery("");
        input.current.focus();
      },
    }),
    [],
  );
  return (
    <input
      id="query"
      ref={input}
      aria-label="Search"
      value={query}
      onChange={(e) => setQuery(e.target.value)}
    />
  );
}
function App() {
  const search = useRef(null);
  return (
    <>
      <SearchBox ref={search} />
      <button id="focus" onClick={() => search.current?.focus()}>
        Focus
      </button>
      <button id="clear" onClick={() => search.current?.clear()}>
        Clear
      </button>
    </>
  );
}
=== tests
expr | Parent can focus and clear through narrow methods | (await click("#focus"),root.ownerDocument.activeElement===$("#query")) && (await type("#query","React"),await click("#clear"),$("#query").value==="" && root.ownerDocument.activeElement===$("#query"))
