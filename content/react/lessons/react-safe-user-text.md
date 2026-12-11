---
title: Keep User Text as Text
kind: theory_practice
xp: 20
gems: 5
---
=== theory
React escapes text interpolated into JSX. Passing untrusted content to dangerouslySetInnerHTML bypasses that protection. Treat rich HTML as a separate boundary with a reviewed sanitization policy; do not invent a regex sanitizer. URL and server-side authorization rules need separate defenses.

Use Run to inspect the Preview and Console. Submit checks observable behavior on fresh renders; keep components pure and preserve the specified DOM contract. Explain why your change works before continuing.
=== task
Comment({body}) renders body as text inside #comment. App supplies the literal string <img src=x onerror=alert(1)>. It must remain readable text with no img or script element. Do not use dangerouslySetInnerHTML.
=== hint
Start with the smallest state and the supplied props. Derive everything else during rendering. Exercise both the normal path and the failure or empty case in the Preview.
=== starter
import React from "react";
function Comment({ body }) {
  return <div id="comment" dangerouslySetInnerHTML={{ __html: body }} />;
}
function App() {
  return <Comment body="<img src=x onerror=alert(1)>" />;
}
=== solution
import React from "react";
function Comment({ body }) {
  return <div id="comment">{body}</div>;
}
function App() {
  return <Comment body="<img src=x onerror=alert(1)>" />;
}
=== tests
expr | Untrusted markup stays inert text | text("#comment")==="<img src=x onerror=alert(1)>" && $("img")===null && $("script")===null
expr | Works with another payload | (await render(Comment,{body:"<script>bad()</script>"}),text("#comment")==="<script>bad()</script>" && $("script")===null)
nocode | Does not opt out of escaping | /dangerouslySetInnerHTML/
