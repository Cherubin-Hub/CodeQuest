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
