---
title: Mastery — Find a Leaking Subscription
kind: mastery
xp: 45
gems: 10
---
=== theory
A leak can hide behind a UI that still looks right. Test setup and teardown counts with an injected adapter and repeatedly mount the subscriber. The important invariant is that each active subscription has one owner and is disposed once. Development Strict Mode may deliberately replay setup and cleanup to expose missing teardown.

Use Run to inspect the Preview and Console. Submit checks observable behavior on fresh renders; keep components pure and preserve the specified DOM contract. Explain why your change works before continuing.
=== task
Subscriber({subscribe}) calls subscribe(callback) in an effect, where subscribe returns a dispose function. callback receives a string shown in #message, initially Waiting. Return the disposer from the effect and depend on subscribe. App #toggle mounts/unmounts Subscriber and accepts a subscribe prop; default subscribe returns a no-op disposer.
=== hint
Start with the smallest state and the supplied props. Derive everything else during rendering. Exercise both the normal path and the failure or empty case in the Preview.
=== starter
import React, { useState, useEffect } from "react";
const noopSubscribe = () => () => {};
function Subscriber({ subscribe }) {
  const [message, setMessage] = useState("Waiting");
  useEffect(() => {
    subscribe(setMessage);
  }, [subscribe]);
  return <p id="message">{message}</p>;
}
function App({ subscribe = noopSubscribe }) {
  const [show, setShow] = useState(true);
  return (
    <>
      <button id="toggle" onClick={() => setShow((v) => !v)}>
        Toggle
      </button>
      {show && <Subscriber subscribe={subscribe} />}
    </>
  );
}
=== solution
import React, { useState, useEffect } from "react";
const noopSubscribe = () => () => {};
function Subscriber({ subscribe }) {
  const [message, setMessage] = useState("Waiting");
  useEffect(() => subscribe(setMessage), [subscribe]);
  return <p id="message">{message}</p>;
}
function App({ subscribe = noopSubscribe }) {
  const [show, setShow] = useState(true);
  return (
    <>
      <button id="toggle" onClick={() => setShow((v) => !v)}>
        Toggle
      </button>
      {show && <Subscriber subscribe={subscribe} />}
    </>
  );
}
=== tests
expr | Every mounted subscription is disposed once | await (async()=>{let setups=0,cleanups=0,notify;const subscribe=callback=>{setups++;notify=callback;return ()=>{cleanups++;};};await render(App,{subscribe});notify("Update");await wait(30);const received=text("#message")==="Update";await click("#toggle");await click("#toggle");await click("#toggle");return received && setups===2 && cleanups===2;})()
