---
title: Validate Link Schemes Separately from Text
kind: theory_practice
xp: 20
gems: 5
---
=== theory
Text escaping does not establish that an href is an acceptable destination. Apply a narrow URL policy at the boundary. This exercise allows only same-site paths starting with one slash or absolute HTTPS URLs. Protocol-relative, javascript, data and malformed URLs are rejected. Real applications may also need a host allowlist and redirect policy.

Use Run to inspect the Preview and Console. Submit checks observable behavior on fresh renders; keep components pure and preserve the specified DOM contract. Explain why your change works before continuing.
=== task
Implement safeHref(value): accept a trimmed string starting with a single / (reject // and any backslash or control characters) or an absolute https: URL with a host and no username/password. Return the trimmed string when allowed, otherwise null. SafeLink renders an anchor for an allowed href and a span for rejected input. App shows a React documentation link.
=== hint
Start with the smallest state and the supplied props. Derive everything else during rendering. Exercise both the normal path and the failure or empty case in the Preview.
=== starter
import React from "react";
function safeHref(value) {
  return value;
}
function SafeLink({ href, children }) {
  return <a href={href}>{children}</a>;
}
function App() {
  return <SafeLink href="https://react.dev">React docs</SafeLink>;
}
=== solution
import React from "react";
function safeHref(value) {
  if (typeof value !== "string") return null;
  const href = value.trim();
  if (/[\x00-\x20\x7f\\]/.test(href)) return null;
  if (href.startsWith("/") && !href.startsWith("//")) return href;
  try {
    const url = new URL(href);
    if (url.protocol === "https:" && url.host && !url.username && !url.password)
      return href;
  } catch {}
  return null;
}
function SafeLink({ href, children }) {
  const safe = safeHref(href);
  return safe ? <a href={safe}>{children}</a> : <span>{children}</span>;
}
function App() {
  return <SafeLink href="https://react.dev">React docs</SafeLink>;
}
=== tests
expr | Rejects dangerous and ambiguous schemes | ["javascript:alert(1)","data:text/html,x","//evil.test","/\\evil.test","https://user:pass@example.test","http://example.test",null].every(x=>safeHref(x)===null)
expr | Allows explicit HTTPS and local paths | safeHref(" /projects?q=react ")==="/projects?q=react" && safeHref("https://react.dev/learn")==="https://react.dev/learn"
expr | Rejected destination is not clickable | (await render(SafeLink,{href:"javascript:bad()",children:"Open"}),$("a")===null && text("span")==="Open")
