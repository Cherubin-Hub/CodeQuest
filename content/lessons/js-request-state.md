---
title: Model Loading, Success & Error Explicitly
kind: theory_practice
---
=== theory
A request is more than a data variable. The interface must distinguish idle, loading, success, and error. Publish loading before awaiting; publish success or error after settlement. Preserve falsy successful values such as 0. An explicit state shape prevents a blank screen from being confused with an empty successful response.
=== task
Write async loadState(load,publish). Publish {status:"loading"}, then {status:"success",data} on success or {status:"error",message} for an Error failure. Return the final published state.
=== hint
Publish the initial state before the try/await and the final state exactly once afterward.
=== starter
async function loadState(load,publish){}
=== solution
async function loadState(load, publish) {
    publish({ status: "loading" });
    let state;
    try {
        state = { status: "success", data: await load() };
    }
    catch (e) {
        state = { status: "error", message: e.message };
    }
    publish(state);
    return state;
}
=== tests
expr | Publishes loading before successful data | await(async()=>{const states=[];const r=await loadState(async()=>0,s=>states.push(s));return states.length===2&&states[0].status==="loading"&&r.status==="success"&&r.data===0&&states[1]===r;})()
expr | Publishes a recoverable error state | await(async()=>{const states=[];const r=await loadState(async()=>{throw new Error("offline");},s=>states.push(s));return states[0].status==="loading"&&r.status==="error"&&r.message==="offline";})()
=== quiz
? Why is a single `data` variable not enough to describe a request?
- It cannot store objects
+ It can't tell loading, an empty success and an error apart
- It is always `undefined` until the request ends
> A blank `data` could mean "still loading", "failed" or "loaded nothing". Explicit states remove the guesswork.

? When should the loading state be published?
- After the load settles
+ Before awaiting the load
- Only if the load takes longer than a second
> The interface needs to show loading while the work is in progress, so publish it before you await.

? A load resolves with `0`. What does this check show?
```js
const data = 0;
console.log(data ? "success" : "empty");
```
- `success`
- `0`
+ `empty`
> `0` is falsy, so a truthiness check treats a real result as missing. Track success with a status field instead.

? What does this print?
```js
async function demo() {
  console.log("loading");
  try {
    await Promise.reject(new Error("offline"));
    console.log("success");
  } catch (e) {
    console.log("error: " + e.message);
  }
}
demo();
```
+ `loading`, `error: offline`
- `loading`, `success`
- `loading`, `success`, `error: offline`
> The awaited rejection jumps straight to `catch`, so the success line never runs.

? For one call, how many times should `publish` run?
+ Twice: loading, then success or error
- Once, with the final state
- Three times: idle, loading, final
> The task publishes loading first and the settled state exactly once afterwards.
