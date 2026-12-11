---
title: Inject Navigation Instead of Reloading
kind: theory_practice
xp: 20
gems: 5
---
=== theory
Client navigation should preserve meaningful app state while changing views. An anchor retains link semantics, and a router adapter owns the navigation. Only intercept unmodified primary clicks; modified clicks should keep browser behavior. This lab uses in-memory navigation because the sandbox has no application history.

Use Run to inspect the Preview and Console. Submit checks observable behavior on fresh renders; keep components pure and preserve the specified DOM contract. Explain why your change works before continuing.
=== task
Implement NavLink({to,navigate,children}) as an anchor with href=to. For primary clicks with no modifier, prevent default and call navigate(to). Ignore modified clicks. App switches #page from home to projects using this link and retains #count when navigating.
=== hint
Start with the smallest state and the supplied props. Derive everything else during rendering. Exercise both the normal path and the failure or empty case in the Preview.
=== starter
import React, { useState } from "react";
function NavLink({ to, navigate, children }) {
  return <a href={to}>{children}</a>;
}
function App() {
  const [page, setPage] = useState("home");
  const [count, setCount] = useState(0);
  return (
    <>
      <NavLink to="projects" navigate={setPage}>
        Projects
      </NavLink>
      <p id="page">{page}</p>
      <button id="count" onClick={() => setCount((n) => n + 1)}>
        {count}
      </button>
    </>
  );
}
=== solution
import React, { useState } from "react";
function NavLink({ to, navigate, children }) {
  return (
    <a
      href={to}
      onClick={(e) => {
        if (
          e.button === 0 &&
          !e.metaKey &&
          !e.ctrlKey &&
          !e.shiftKey &&
          !e.altKey
        ) {
          e.preventDefault();
          navigate(to);
        }
      }}
    >
      {children}
    </a>
  );
}
function App() {
  const [page, setPage] = useState("home");
  const [count, setCount] = useState(0);
  return (
    <>
      <NavLink to="projects" navigate={setPage}>
        Projects
      </NavLink>
      <p id="page">{page}</p>
      <button id="count" onClick={() => setCount((n) => n + 1)}>
        {count}
      </button>
    </>
  );
}
=== tests
expr | Navigation keeps independent state | (await click("#count"),await click("a"),text("#page")==="projects" && text("#count")==="1")
expr | Respects modified clicks | await (async()=>{const calls=[];await render(NavLink,{to:"#project",navigate:p=>calls.push(p),children:"Open"});const e=new window.MouseEvent("click",{bubbles:true,cancelable:true,ctrlKey:true,button:0});$("a").dispatchEvent(e);await wait(20);return calls.length===0 && !e.defaultPrevented;})()
