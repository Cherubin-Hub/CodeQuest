---
title: Test Rejections Instead of Forgetting to Await
kind: theory_practice
---
=== theory
A test that starts an async operation without awaiting it may finish before a failure occurs. An assertion for rejection must await the operation and fail when it unexpectedly succeeds. Distinguish the expected error contract from unrelated failures. Test helpers should not swallow exceptions and then report a pass.
=== task
Write async rejectsWith(operation,message) returning true only when awaiting operation throws an Error with the exact message. Return false for success or a different error.
=== hint
Return false after a successful await; compare the caught error in catch.
=== starter
async function rejectsWith(operation,message){}
=== solution
async function rejectsWith(operation, message) {
    try {
        await operation();
        return false;
    }
    catch (error) {
        return error instanceof Error && error.message === message;
    }
}
=== tests
expr | Awaits and matches actual rejection | await rejectsWith(async()=>{await Promise.resolve();throw new Error("expected");},"expected")
expr | Fails on success and wrong errors | !(await rejectsWith(async()=>3,"expected"))&&!(await rejectsWith(async()=>{throw new Error("other");},"expected"))
