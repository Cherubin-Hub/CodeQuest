---
title: Prevent an Older Response from Replacing Newer Data
kind: theory_practice
---
=== theory
Two requests can finish in the reverse order from which they started. Cancellation helps when supported, but a generation token also prevents stale completions from publishing. Increment the token when starting work, remember its local value, and publish only if it still matches. The operation itself may still finish; the guard controls ownership of the interface state.
=== task
Write createLatestLoader(publish) returning async run(load). Only the most recently started call may publish its successful result. Return every caller’s own result. Propagate errors; do not publish failures in this exercise.
=== hint
Capture a version number before awaiting, then compare it with the latest version afterward.
=== starter
function createLatestLoader(publish){}
=== solution
function createLatestLoader(publish) {
    let version = 0;
    return async (load) => {
        const mine = ++version;
        const value = await load();
        if (mine === version)
            publish(value);
        return value;
    };
}
=== tests
expr | Ignores a late older success | await(async()=>{const out=[];const run=createLatestLoader(v=>out.push(v));let finish;const first=run(()=>new Promise(r=>finish=r));const second=run(async()=>"new");await second;finish("old");return(await first)==="old"&&out.join()==="new";})()
=== quiz
? Search A starts, then search B. B finishes first, then A. Without a guard, which result is left on screen?
+ A's, because it published last
- B's, because it started last
- Neither
> Whatever publishes last wins. The older A response overwrites the newer B data.

? What does this print?
```js
let version = 0;
function start() {
  return ++version;
}
const a = start();
const b = start();
console.log(a === version, b === version);
```
- `true true`
- `true false`
+ `false true`
> Each start bumps the shared counter. Only the most recent token still matches it.

? When must a call capture its own token?
- After the await, when the result arrives
- Only if the call fails
+ Synchronously when it starts, before awaiting
> If you read the counter after awaiting, every call sees the latest value and they all think they are current.

? Does the generation token stop the older request's work?
+ No, the work still finishes; only publishing is skipped
- Yes, it cancels the request
> A token decides who may update the interface. Stopping work needs real cancellation, such as an AbortSignal.

? An older call finishes after a newer one. What should its `run` promise resolve to?
+ Its own result
- `undefined`, because it is stale
- The newer call's result
> Each caller still gets its own value. Only publishing to shared state is blocked.
