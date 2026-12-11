---
title: Preserve the Cause When Adding Context
kind: theory_practice
---
=== theory
A low-level failure can be difficult to interpret at an application boundary. Error accepts a cause option so you can add a useful message while retaining the original error for diagnostics. Avoid replacing every error with a generic string that loses its identity and details. User-facing messages should not expose credentials or raw server internals.
=== task
Write async loadConfig(load) returning the awaited result, or throwing Error("Could not load configuration",{cause:original}) when load fails synchronously or asynchronously.
=== hint
Catch the original error into a cause variable and pass it in the Error options.
=== starter
async function loadConfig(load){}
=== solution
async function loadConfig(load) {
    try {
        return await load();
    }
    catch (cause) {
        throw new Error("Could not load configuration", { cause });
    }
}
=== tests
expr | Preserves successful values | (await loadConfig(async()=>0))===0
expr | Keeps original failure identity | await(async()=>{const cause=new Error("disk");try{await loadConfig(()=>{throw cause;});return false;}catch(e){return e.message==="Could not load configuration"&&e.cause===cause;}})()
=== quiz
? What does this print?
```js
const low = new Error("disk");
const high = new Error("Could not save", { cause: low });
console.log(high.message, high.cause === low);
```
- `disk true`
+ `Could not save true`
- `Could not save false`
> The new message adds context, and `cause` keeps the original error object itself.

? What is lost with `throw new Error("failed: " + e)`?
- Nothing, the message includes the original
- Only the stack of the new error
+ The original error object, with its type, stack and other details
> Turning an error into a string keeps its text but drops its identity and diagnostics.

? What does this print?
```js
async function run(fn) {
  try {
    return await fn();
  } catch (e) {
    return "caught " + e.message;
  }
}
run(() => {
  throw new Error("sync");
}).then(console.log);
```
- It crashes with `sync`
- `undefined`
+ `caught sync`
> Calling `fn()` inside the `try` means a synchronous throw is caught the same way as a rejection.

? What should a user-facing error message contain?
+ A clear, general explanation, with details kept for diagnostics
- The full server response and stack trace
- Any credentials involved, so the user can check them
> Users need a clear message. Raw internals and secrets belong in logs, not on screen.
