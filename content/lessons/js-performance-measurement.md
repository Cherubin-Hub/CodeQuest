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
=== quiz
? Why time code with a monotonic clock?
- It has higher resolution than any other clock
- It ignores the time spent in the measured function
+ It cannot jump backwards when the system time changes
> A wall clock can be adjusted mid-measurement and give a negative or wrong duration.

? What does this print?
```js
const ticks = [100, 130];
const now = () => ticks.shift();
const start = now();
const end = now();
console.log(end - start);
```
- `100`
+ `30`
- `-30`
> An injected fake clock returns known values, so the test can check the duration exactly.

? Why shouldn't a unit test require that a function finishes in under 5 ms?
- `performance.now()` is not precise enough
- Tests can't measure time
+ Timings vary across machines and runs, making the test flaky
> Unit tests should check that measuring works, not demand an arbitrary threshold.

? The measured function throws. What should `measure` do?
+ Let the error propagate
- Return `{ value: undefined, duration }`
- Return `{ duration: 0 }`
> Reporting a successful measurement would hide the failure.

? How does a benchmark differ from profiling a real workload?
+ A benchmark times one isolated operation; profiling shows where real usage spends time
- They are the same thing
- A benchmark is always more accurate
> A fast micro-benchmark doesn't prove that part was the bottleneck users feel.
