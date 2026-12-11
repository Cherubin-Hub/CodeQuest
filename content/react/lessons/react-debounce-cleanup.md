---
title: Debounce a Value with Timer Ownership
kind: theory_practice
xp: 20
gems: 5
---
=== theory
Debouncing waits for a quiet period before publishing a value. Unlike deferred rendering, it deliberately uses time. Clear the previous timeout whenever the value or delay changes and on unmount. In a search app, consider both request cancellation and response ordering after reducing request frequency.

Use Run to inspect the Preview and Console. Submit checks observable behavior on fresh renders; keep components pure and preserve the specified DOM contract. Explain why your change works before continuing.
=== task
Implement useDebounced(value,delay) using state and an effect with timeout cleanup. App #query stays immediately controlled, while #published uses useDebounced(query,40). After typing React and waiting, published must be React. Clear the input and verify empty publication.
=== hint
Start with the smallest state and the supplied props. Derive everything else during rendering. Exercise both the normal path and the failure or empty case in the Preview.
=== starter
import React, { useState } from "react";
function useDebounced(value, delay) {
  return "";
}
function App() {
  const [query, setQuery] = useState("");
  const published = useDebounced(query, 40);
  return (
    <>
      <input
        id="query"
        aria-label="Search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
      />
      <p id="published">{published}</p>
    </>
  );
}
=== solution
import React, { useState, useEffect } from "react";
function useDebounced(value, delay) {
  const [published, setPublished] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => setPublished(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);
  return published;
}
function App() {
  const [query, setQuery] = useState("");
  const published = useDebounced(query, 40);
  return (
    <>
      <input
        id="query"
        aria-label="Search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
      />
      <p id="published">{published}</p>
    </>
  );
}
=== tests
expr | Publishes the latest value and empty input | (await type("#query","Re"),await type("#query","React"),await wait(80),text("#published")==="React") && (await type("#query",""),await wait(80),text("#published")==="")
code | Owns timeout cleanup | /clearTimeout\(/
