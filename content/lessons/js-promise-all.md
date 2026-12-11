---
title: Start Independent Work Together
kind: theory_practice
---
=== theory
`Promise.all` waits for independent Promises and preserves their input order even when they finish in another order. It rejects when one rejects; it does not cancel the other operations. Start operations before awaiting the combined Promise, rather than awaiting inside a loop. This is concurrency, not a guarantee of parallel CPU execution.
=== task
Write async `loadTogether(loaders)` starting every loader and returning their results in input order with Promise.all. Empty input returns an empty array. Let failures reject.
=== hint
Map each loader to its returned Promise first, then await Promise.all on that array.
=== starter
async function loadTogether(loaders) {
  // Start all loaders before waiting.
}
=== solution
async function loadTogether(loaders) {
    return Promise.all(loaders.map(load => load()));
}
=== tests
expr | Preserves input order | JSON.stringify(await loadTogether([async()=>"A",async()=>"B"]))==='["A","B"]' && (await loadTogether([])).length===0
expr | Starts both before awaiting the first | await (async()=>{let release;let started=false;const first=new Promise(r=>{release=r;});const p=loadTogether([()=>first,()=>{started=true;release(1);return Promise.resolve(2);}]);const values=await p;return started&&values.join()==="1,2";})()
expr | Propagates failures | await (async()=>{try{await loadTogether([async()=>{throw new Error("no");}]);return false;}catch(e){return e.message==="no";}})()

=== quiz
? What does this give?
```js
const wait = (ms, v) => new Promise(r => setTimeout(() => r(v), ms));
await Promise.all([wait(30, "slow"), wait(5, "fast")]);
```
- `[ 'fast', 'slow' ]`
+ `[ 'slow', 'fast' ]`
- `'fast'`
> `Promise.all` keeps the input order, no matter which finishes first.

? What does `await Promise.all([])` give?
+ `[]`
- `undefined`
- It never finishes
> An empty input fulfills right away with an empty array.

? What happens if one of the Promises rejects?
- `Promise.all` skips it
+ `Promise.all` rejects, but the other operations are not cancelled
- All the other operations are cancelled
> It rejects with the first failure; the rest keep running in the background.

? Why is awaiting inside a loop slower here?
- `await` can't be used in loops
+ Each operation starts only after the previous one finishes
- The results come back in the wrong order
> Start all operations first, then await them together with `Promise.all`.
