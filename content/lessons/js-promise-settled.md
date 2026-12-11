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

=== quiz
? What does `Promise.allSettled` give for a fulfilled operation with value `1`?
- `{ ok: true, value: 1 }`
+ `{ status: "fulfilled", value: 1 }`
- `1`
> Each outcome has a `status`; fulfilled ones carry `value`, rejected ones carry `reason`.

? Where is the error for a rejected job?
- In `value`
- In `error`
+ In `reason`
> Rejected outcomes look like `{ status: "rejected", reason }`.

? When is `allSettled` better than `Promise.all`?
+ When failures are independent and partial results are still useful
- When any failure should stop everything
- When you need the fastest single result
> `allSettled` never rejects for a single failure; it reports every outcome.

? What happens here, where a job throws synchronously?
```js
const jobs = [() => { throw new Error("sync"); }];
await Promise.allSettled(jobs.map(job => job()));
```
- It reports `{ status: "rejected", ... }`
+ `map` throws before `allSettled` even runs
- It reports `{ status: "fulfilled", value: undefined }`
> The throw happens while starting the job. Start it with `Promise.resolve().then(job)` to turn it into a rejection.
