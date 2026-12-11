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
