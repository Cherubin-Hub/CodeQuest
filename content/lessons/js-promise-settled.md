---
title: Keep Partial Successes
kind: theory_practice
---
=== theory
`Promise.allSettled` waits for every operation and reports either `{status:"fulfilled", value}` or `{status:"rejected", reason}` for each. Use it when failures are independent and partial results are useful. A synchronous throw while starting an operation must also be converted into a rejected Promise to participate in the report.
=== task
Write async `settleJobs(jobs)` returning an ordered list of `{ok:true,value}` or `{ok:false,error}`. error is the Error message. Jobs may return values, return Promises, reject, or throw synchronously. Empty input returns [].
=== hint
Promise.resolve().then(job) turns a synchronous throw into a rejection. Map each allSettled outcome to your API shape.
=== starter
async function settleJobs(jobs) {
  // Normalize start-up errors and settled outcomes.
}
=== solution
async function settleJobs(jobs) {
    const settled = await Promise.allSettled(jobs.map(job => Promise.resolve().then(job)));
    return settled.map(r => r.status === "fulfilled" ? { ok: true, value: r.value } : { ok: false, error: r.reason.message });
}
=== tests
expr | Reports successes and both failure forms | JSON.stringify(await settleJobs([()=>3,async()=>{throw new Error("async");},()=>{throw new Error("sync");}]))==='[{"ok":true,"value":3},{"ok":false,"error":"async"},{"ok":false,"error":"sync"}]'
expr | Handles empty input | (await settleJobs([])).length===0
