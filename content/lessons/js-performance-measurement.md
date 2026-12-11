---
title: Measure an Operation without Guessing Its Cost
kind: theory_practice
---
=== theory
Optimizing from intuition can make code more complex without helping users. Measure a clearly defined operation using a monotonic clock, record the workload, and compare equivalent results. Short timings vary across machines, so unit tests should check instrumentation behavior rather than demand an arbitrary millisecond threshold. A benchmark is not a substitute for profiling a real workload.
=== task
Write measure(fn,now) returning {value,duration}. Call now before and after fn, run fn exactly once, and return the difference. Propagate fn failures instead of reporting a successful measurement.
=== hint
Record start, execute once, record end, and return the elapsed difference.
=== starter
function measure(fn,now){}
=== solution
function measure(fn, now) {
    const start = now();
    const value = fn();
    const duration = now() - start;
    return { value, duration };
}
=== tests
expr | Measures one execution with the injected clock | (()=>{let calls=0;const ticks=[10,17],result=measure(()=>{calls++;return 0;},()=>ticks.shift());return result.value===0&&result.duration===7&&calls===1;})()
expr | Does not swallow operation failures | (()=>{const e=new Error("x");try{measure(()=>{throw e;},()=>0);return false;}catch(err){return err===e;}})()
