---
title: Read a Stable Promise with use
kind: theory_practice
xp: 20
gems: 5
---
=== theory
Suspense reacts to supported suspending reads, such as use of a stable promise; fetching inside an ordinary effect does not activate it. Supply a promise whose identity is stable for the request. A new promise on every render can cause repeated suspension. Rejections need an error boundary.

Use Run to inspect the Preview and Console. Submit checks observable behavior on fresh renders; keep components pure and preserve the specified DOM contract. Explain why your change works before continuing.
=== task
Message({resource}) reads a supplied promise with use(resource), rendering #message. App accepts resource (default stable promise resolving Welcome) and wraps Message in Suspense with #loading Loading message. Tests supply a pending promise and resolve it. Keep resource creation outside render.
=== hint
Start with the smallest state and the supplied props. Derive everything else during rendering. Exercise both the normal path and the failure or empty case in the Preview.
=== starter
import React, { Suspense } from "react";
const defaultResource = Promise.resolve("Welcome");
function Message({ resource }) {
  return <p id="message">Not read</p>;
}
function App({ resource = defaultResource }) {
  return (
    <Suspense fallback={<p id="loading">Loading message</p>}>
      <Message resource={resource} />
    </Suspense>
  );
}
=== solution
import React, { Suspense, use } from "react";
const defaultResource = Promise.resolve("Welcome");
function Message({ resource }) {
  const message = use(resource);
  return <p id="message">{message}</p>;
}
function App({ resource = defaultResource }) {
  return (
    <Suspense
      fallback={
        <p id="loading" role="status">
          Loading message
        </p>
      }
    >
      <Message resource={resource} />
    </Suspense>
  );
}
=== tests
expr | Reads a resolved promise | (await wait(350),text("#message")==="Welcome")
expr | Fallback covers a genuinely pending resource | await (async()=>{let finish;const resource=new Promise(r=>{finish=r;});await render(App,{resource});const pending=text("#loading")==="Loading message";finish("Available");await wait(350);return pending && text("#message")==="Available" && $("#loading")===null;})()
