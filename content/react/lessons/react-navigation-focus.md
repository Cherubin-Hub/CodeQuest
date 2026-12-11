---
title: Announce Navigation with Focus
kind: theory_practice
xp: 20
gems: 5
---
=== theory
When a single-page app changes its main content, keyboard focus can remain on an unrelated navigation control. A deliberate focus policy can move focus to the new view heading after navigation. Use tabIndex=-1 for a programmatically focusable heading. Test browser history and screen-reader announcements in a real application too.

Use Run to inspect the Preview and Console. Submit checks observable behavior on fresh renders; keep components pure and preserve the specified DOM contract. Explain why your change works before continuing.
=== task
App has #navigate switching from Home to Projects. #heading is the current h1, with tabIndex=-1 and a ref. After the page changes, focus the heading in an effect. Keep navigation a button for this in-memory exercise.
=== hint
Start with the smallest state and the supplied props. Derive everything else during rendering. Exercise both the normal path and the failure or empty case in the Preview.
=== starter
import React, { useState } from "react";
function App() {
  const [page, setPage] = useState("Home");
  return (
    <>
      <button id="navigate" onClick={() => setPage("Projects")}>
        Projects
      </button>
      <h1 id="heading">{page}</h1>
    </>
  );
}
=== solution
import React, { useState, useEffect, useRef } from "react";
function App() {
  const [page, setPage] = useState("Home");
  const heading = useRef(null);
  useEffect(() => {
    heading.current.focus();
  }, [page]);
  return (
    <>
      <button id="navigate" onClick={() => setPage("Projects")}>
        Projects
      </button>
      <h1 id="heading" ref={heading} tabIndex={-1}>
        {page}
      </h1>
    </>
  );
}
=== tests
expr | New view receives focus | (await click("#navigate"),text("#heading")==="Projects" && root.ownerDocument.activeElement===$("#heading") && $("#heading").tabIndex===-1)
