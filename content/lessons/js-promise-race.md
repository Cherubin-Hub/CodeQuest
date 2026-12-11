---
title: Race Settlement without Assuming Cancellation
kind: theory_practice
---
=== theory
Promise.race adopts the first fulfillment or rejection from its inputs. The other operations keep running unless they explicitly cooperate with cancellation. A timeout wrapper needs to clear its own timer when work finishes; merely racing a timer is not enough to release resources or stop a request. This exercise isolates first-settlement behavior.
=== task
Write firstSettled(promises) returning Promise.race(promises). Preserve the exact winning fulfillment value or rejection reason. Inputs are nonempty.
=== hint
Return the race Promise and leave cancellation as an explicit separate policy.
=== starter
function firstSettled(promises){}
=== solution
function firstSettled(promises) {
    return Promise.race(promises);
}
=== tests
expr | Returns the first settled value | (await firstSettled([new Promise(()=>{}),Promise.resolve(0)]))===0
expr | Does not turn a rejection into success | await(async()=>{const e=new Error("first"),rejected=Promise.reject(e);rejected.catch(()=>{});try{await firstSettled([rejected,new Promise(()=>{})]);return false;}catch(err){return err===e;}})()
=== quiz
? What does this print?
```js
const slow = new Promise(r => setTimeout(() => r("slow"), 50));
const fast = new Promise(r => setTimeout(() => r("fast"), 10));
Promise.race([slow, fast]).then(console.log);
```
- `slow`, because it is listed first
+ `fast`
- `[ 'fast', 'slow' ]`
> `race` settles with whichever input settles first, regardless of its position in the array.

? What does this print?
```js
const failed = Promise.reject(new Error("no"));
const later = new Promise(r => setTimeout(() => r("ok"), 10));
Promise.race([failed, later]).then(
  v => console.log("value", v),
  e => console.log("error", e.message)
);
```
- `value ok`
- `value undefined`
+ `error no`
> A rejection counts as settling. If it comes first, the race rejects with that reason.

? What does `Promise.race([new Promise(() => {}), Promise.resolve(0)])` resolve to?
+ `0`
- `undefined`
- It never resolves
> The pending promise never settles, so the already resolved `0` wins. Falsy values are passed through unchanged.

? After a race settles, what happens to the losing operations?
- They are cancelled automatically
- They are rejected with an `AbortError`
+ They keep running unless they support cancellation
> `race` only picks a winner. It has no way to stop the other operations.

? Why should a timeout wrapper clear its timer when the work finishes first?
+ The timer still holds resources and can keep a Node process alive
- Otherwise the race result changes later
- `clearTimeout` makes the work finish faster
> Losing the race does not remove the timer. Clearing it releases what it holds.
