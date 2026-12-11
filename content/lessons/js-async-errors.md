---
title: Recover from Async Failures
kind: theory_practice
---
=== theory
A rejected Promise becomes a thrown error at an await. Wrap the await in try/catch to recover. A finally block runs whether the operation succeeds or fails, which is useful for cleanup. Avoid catching and silently discarding failures when callers need to distinguish a missing value from an unavailable service.
=== task
Write async `loadWithFallback(load, fallback, cleanup)` returning the awaited loader result or fallback if it throws/rejects. Always call cleanup exactly once after the attempt. cleanup is synchronous and does not throw.
=== hint
The await belongs inside try. Return fallback from catch and invoke cleanup from finally.
=== starter
async function loadWithFallback(load, fallback, cleanup) {
  // Use try, catch, and finally.
}
=== solution
async function loadWithFallback(load, fallback, cleanup) {
    try {
        return await load();
    }
    catch {
        return fallback;
    }
    finally {
        cleanup();
    }
}
=== tests
expr | Preserves a falsy successful value | await (async()=>{let n=0;const r=await loadWithFallback(async()=>0,9,()=>n++);return r===0&&n===1;})()
expr | Recovers and always cleans up | await (async()=>{let n=0;const r=await loadWithFallback(async()=>{throw new Error("x");},"cached",()=>n++);return r==="cached"&&n===1;})()

=== quiz
? What happens at `await` when the Promise rejects?
+ The rejection is thrown as an error at that line
- `await` returns `undefined`
- Nothing; the error is ignored
> That's why `try/catch` around an `await` can recover from rejections.

? What does this print?
```js
async function load() {
  try {
    return await Promise.reject(new Error("x"));
  } catch {
    return "fallback";
  } finally {
    console.log("cleanup");
  }
}
console.log(await load());
```
- `fallback`
+ `cleanup`, then `fallback`
- `fallback`, then `cleanup`
> `finally` runs before the function actually finishes, so `cleanup` prints first.

? Inside `try`, why is `return await load()` safer than `return load()`?
- It's shorter
+ Without `await`, a rejection escapes the `try`, so `catch` never runs
- `return load()` returns `undefined`
> The error must be thrown inside `try` to be caught there.

? Why avoid catching an error and returning nothing?
- It's a syntax error
+ Callers can't tell a missing value from a failed service
- `catch` blocks must rethrow
> Return a deliberate fallback or let the error reach the caller.
