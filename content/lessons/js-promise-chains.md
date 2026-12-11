---
title: Return Values through a Promise Chain
kind: theory_practice
---
=== theory
Every `then` returns another Promise. Returning a value transforms the result; returning a Promise makes the chain wait for it. Forgetting a return causes the next step to receive undefined. For example, `Promise.resolve(3).then(n => n * 2)` fulfills with 6. Errors thrown in a callback reject the returned Promise.
=== task
Write `loadTotal(loadPrices)` calling the injected function once, waiting for its Promise of numbers, and returning a Promise of their sum. Empty input totals zero; propagate loader failure.
=== hint
Return the Promise chain and return the reduced total from the callback. Do not swallow the loader error.
=== starter
function loadTotal(loadPrices) {
  // Return the whole chain.
}
=== solution
function loadTotal(loadPrices) {
    return Promise.resolve().then(loadPrices).then(prices => prices.reduce((a, b) => a + b, 0));
}
=== tests
expr | Totals asynchronously loaded values | (await loadTotal(()=>Promise.resolve([2,5,8])))===15 && (await loadTotal(()=>Promise.resolve([])))===0
expr | Calls once and propagates rejection | await (async()=>{let calls=0;const e=new Error("offline");try{await loadTotal(()=>{calls++;return Promise.reject(e);});return false;}catch(err){return err===e&&calls===1;}})()
