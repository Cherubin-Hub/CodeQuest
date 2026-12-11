---
title: Encode Search State in a URL
kind: theory_practice
xp: 20
gems: 5
---
=== theory
Shareable filters belong in URL state when users need refresh, bookmarks and back navigation. Use URLSearchParams rather than concatenating raw text. Define how invalid values normalize and omit defaults to keep URLs readable. A production router should own writing and subscribing to browser history.

Use Run to inspect the Preview and Console. Submit checks observable behavior on fresh renders; keep components pure and preserve the specified DOM contract. Explain why your change works before continuing.
=== task
Implement searchUrl(query,page=1) returning /projects with q (trimmed, omitted if empty) and page (only integer >1, otherwise omitted) using URLSearchParams. Implement readSearch(search) returning normalized {query,page}, with page default 1. App displays searchUrl("React hooks",2) in #url.
=== hint
Start with the smallest state and the supplied props. Derive everything else during rendering. Exercise both the normal path and the failure or empty case in the Preview.
=== starter
import React from "react";
function searchUrl(query, page = 1) {
  return "/projects";
}
function readSearch(search) {
  return { query: "", page: 1 };
}
function App() {
  return <p id="url">{searchUrl("React hooks", 2)}</p>;
}
=== solution
import React from "react";
function searchUrl(query, page = 1) {
  const p = new URLSearchParams();
  if (query.trim()) p.set("q", query.trim());
  if (Number.isInteger(page) && page > 1) p.set("page", String(page));
  const s = p.toString();
  return "/projects" + (s ? "?" + s : "");
}
function readSearch(search) {
  const p = new URLSearchParams(search);
  const n = Number(p.get("page"));
  return {
    query: (p.get("q") || "").trim(),
    page: Number.isInteger(n) && n >= 1 ? n : 1,
  };
}
function App() {
  return <p id="url">{searchUrl("React hooks", 2)}</p>;
}
=== tests
expr | Encodes reserved characters safely | readSearch(searchUrl("a&b",3).split("?")[1]).query==="a&b" && searchUrl(" ",1)==="/projects"
expr | Normalizes invalid pagination | readSearch("?q=react&page=-1").page===1 && readSearch("?page=2.5").page===1 && readSearch("?page=4").page===4
