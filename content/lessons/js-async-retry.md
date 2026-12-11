---
title: Retry with a Bounded Budget
kind: theory_practice
---
=== theory
Retries can recover transient failures, but they need a strict limit. Count total attempts, not only retries, and return immediately on success. Preserve the final error if the budget is exhausted. In production you would usually add backoff, cancellation, and an idempotency policy; this exercise focuses on the control flow without real waits or network requests.
=== task
Write async `retry(operation, attempts)`. Validate attempts as a positive integer before calling operation. Try at most attempts times, passing the 1-based attempt number. Return the first success; reject with the last error if all fail. Invalid attempts throw RangeError.
=== hint
Validate the budget first. Loop from attempt 1 to attempts, returning inside try and remembering errors in catch.
=== starter
async function retry(operation, attempts) {
  // Bound the loop and retain the final error.
}
=== solution
async function retry(operation, attempts) {
    if (!Number.isInteger(attempts) || attempts < 1)
        throw new RangeError("Invalid attempts");
    let last;
    for (let i = 1; i <= attempts; i++) {
        try {
            return await operation(i);
        }
        catch (e) {
            last = e;
        }
    }
    throw last;
}
=== tests
expr | Stops on the first success | await (async()=>{const seen=[];const r=await retry(async i=>{seen.push(i);if(i<3)throw new Error("wait");return 7;},4);return r===7&&seen.join()==="1,2,3";})()
expr | Preserves the last failure | await (async()=>{let n=0;const e=new Error("last");try{await retry(()=>{n++;throw e;},2);return false;}catch(err){return err===e&&n===2;}})()
expr | Rejects an invalid budget before side effects | await (async()=>{let n=0;try{await retry(()=>n++,0);return false;}catch(e){return e instanceof RangeError&&n===0;}})()
