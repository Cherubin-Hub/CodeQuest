---
title: Separate Retry Policy from Execution
kind: mastery
---
=== theory
Resilience is a policy decision: retry only failures considered transient and only when repeating the operation is acceptable. Inject both the operation and the policy so tests do not depend on network timing. A retry budget bounds total attempts. Cancellation should stop new attempts even when a failure would otherwise be retryable.
=== task
Write async `runResilient(operation,{attempts,shouldRetry,signal})`. Require positive integer attempts. Before each attempt, reject with Error("Aborted") if signal is aborted. Pass the 1-based attempt to operation. On failure, propagate it if the budget is exhausted or shouldRetry(error,attempt) is false; otherwise try again. Never call shouldRetry after the final attempt. The signal is optional.
=== hint
Check cancellation before every attempt. In catch, test the final-attempt boundary before invoking the retry policy.
=== starter
async function runResilient(operation,options) {
  // Keep policy decisions separate from the attempt itself.
}
=== solution
async function runResilient(operation, { attempts, shouldRetry, signal }) {
    if (!Number.isInteger(attempts) || attempts < 1)
        throw new RangeError("Invalid attempts");
    for (let i = 1; i <= attempts; i++) {
        if (signal?.aborted)
            throw new Error("Aborted");
        try {
            return await operation(i);
        }
        catch (e) {
            if (i === attempts || !shouldRetry(e, i))
                throw e;
        }
    }
}
=== tests
expr | Retries only when policy permits | await (async()=>{let n=0;return (await runResilient(async()=>{if(++n<2)throw new Error("temporary");return 7;},{attempts:3,shouldRetry:e=>e.message==="temporary"}))===7&&n===2;})()
expr | Propagates permanent errors and respects final budget | await (async()=>{let n=0,p=0;const e=new Error("stop");try{await runResilient(()=>{n++;throw e;},{attempts:1,shouldRetry:()=>{p++;return true;}});return false;}catch(err){return err===e&&n===1&&p===0;}})()
expr | Honors cancellation between attempts | await (async()=>{const c=new AbortController();let n=0;try{await runResilient(()=>{n++;c.abort();throw new Error("retry");},{attempts:3,shouldRetry:()=>true,signal:c.signal});return false;}catch(e){return e.message==="Aborted"&&n===1;}})()
