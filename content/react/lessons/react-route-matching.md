---
title: Match Routes Explicitly
kind: theory_practice
xp: 20
gems: 5
---
=== theory
Routing chooses a view from a URL. Make supported patterns explicit and provide a not-found result. A framework router also handles history, navigation, accessibility and server integration. This lesson tests a small pure matcher, not a replacement for those production features.

Use Run to inspect the Preview and Console. Submit checks observable behavior on fresh renders; keep components pure and preserve the specified DOM contract. Explain why your change works before continuing.
=== task
Implement matchRoute(path): / returns {page:"home"}; /projects returns {page:"projects"}; /projects/<id> with exactly one nonempty path segment returns {page:"detail",id:decodedId}; malformed encoding or any other path returns {page:"not-found"}. App displays the page for /projects/alpha in #page.
=== hint
Start with the smallest state and the supplied props. Derive everything else during rendering. Exercise both the normal path and the failure or empty case in the Preview.
=== starter
import React from "react";
function matchRoute(path) {
  return { page: "home" };
}
function App() {
  return <p id="page">{matchRoute("/projects/alpha").page}</p>;
}
=== solution
import React from "react";
function matchRoute(path) {
  if (path === "/") return { page: "home" };
  if (path === "/projects") return { page: "projects" };
  const match = /^\/projects\/([^/]+)$/.exec(path);
  if (match) {
    try {
      return { page: "detail", id: decodeURIComponent(match[1]) };
    } catch {}
  }
  return { page: "not-found" };
}
function App() {
  return <p id="page">{matchRoute("/projects/alpha").page}</p>;
}
=== tests
expr | Matches known patterns | matchRoute("/").page==="home" && matchRoute("/projects").page==="projects" && matchRoute("/projects/A%20B").id==="A B"
expr | Rejects unknown and malformed routes | ["/missing","/projects/","/projects/a/b","/projects/%ZZ"].every(p=>matchRoute(p).page==="not-found")
