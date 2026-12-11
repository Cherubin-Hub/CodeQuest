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
