---
title: Throttle with an Injected Clock
kind: theory_practice
---
=== theory
Throttling limits the rate of accepted operations. A leading-edge throttle runs the first call immediately and ignores calls until the interval passes. Inject a monotonic clock so tests can advance time without sleeping. State the contract: this exercise drops intermediate calls and does not schedule a trailing call.
=== task
Write throttle(fn,interval,now) returning a wrapper. First call runs; later calls run only when now()-lastRun>=interval. Return true when accepted, false when dropped. Pass accepted arguments to fn.
=== hint
Initialize lastRun so the first call is accepted, including when the clock starts at zero.
=== starter
function throttle(fn,interval,now){}
=== solution
function throttle(fn, interval, now) {
    let last = -Infinity;
    return (...args) => {
        const time = now();
        if (time - last < interval)
            return false;
        last = time;
        fn(...args);
        return true;
    };
}
=== tests
expr | Checks exact time boundary | (()=>{let time=0;const out=[],f=throttle(v=>out.push(v),10,()=>time);const a=f(1);time=9;const b=f(2);time=10;const c=f(3);return a&&!b&&c&&out.join()==="1,3";})()
=== quiz
? A leading-edge throttle with a 100 ms interval is called at 0, 50, 100 and 120 ms. Which calls run?
+ 0 and 100
- Only 0
- 0, 100 and 120
> The first call runs. At 100 exactly the interval has passed, so it runs. 50 and 120 are too soon after a run.

? How is throttling different from debouncing?
+ Throttling runs at a limited rate; debouncing waits for a quiet period
- Throttling waits for a quiet period; debouncing runs at a limited rate
- They are the same thing
> A throttle can run during a burst of calls. A debounce waits until calls stop.

? Why prefer a monotonic clock such as `performance.now()` over `Date.now()`?
- It has a nicer date format
+ It never jumps backwards when the system time is changed
- `Date.now()` is not available in browsers
> Wall-clock time can be adjusted. A monotonic clock only moves forward, so intervals stay correct.

? In this lesson, what happens to a call that arrives too soon?
- It is queued and runs once the interval ends
- It throws an error
+ It is dropped and the wrapper returns `false`
> The contract has no trailing call. Rejected calls are reported and forgotten.
