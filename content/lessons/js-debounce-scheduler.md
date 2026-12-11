---
title: Debounce with an Injected Scheduler
kind: theory_practice
---
=== theory
Debouncing delays work until a quiet period: each new call replaces the pending scheduled call. Testing with real time makes boundary races difficult to reproduce, so inject schedule and cancel functions. Expose cancellation so a component can clean up when removed. This exercise uses last-call arguments and does not implement leading-edge execution.
=== task
Write debounce(fn,delay,schedule,cancel) returning a function plus a .cancel() method. A new call cancels the previous scheduled handle. When executed, call fn with only the latest call’s arguments. .cancel() prevents pending work. Scheduler returns a handle; cancel consumes it.
=== hint
Keep a pending flag distinct from the handle, which may itself be zero.
=== starter
function debounce(fn,delay,schedule,cancel){}
=== solution
function debounce(fn, delay, schedule, cancel) {
    let pending = false, handle;
    function wrapped(...args) {
        if (pending)
            cancel(handle);
        pending = true;
        handle = schedule(() => {
            pending = false;
            fn(...args);
        }, delay);
    }
    wrapped.cancel = () => {
        if (pending) {
            cancel(handle);
            pending = false;
        }
    };
    return wrapped;
}
=== tests
expr | Keeps only latest work and cancels explicitly | (()=>{let id=0;const jobs=new Map(),out=[];const f=debounce(v=>out.push(v),20,fn=>{jobs.set(++id,fn);return id;},id=>jobs.delete(id));f(1);f(2);if(jobs.size!==1)return false;for(const job of [...jobs.values()])job();jobs.clear();f(3);f.cancel();return out.join()==="2"&&jobs.size===0;})()
=== quiz
? A debounced function with a 20 ms delay is called at 0 ms, 5 ms and 10 ms. When does the work run?
+ Once at about 30 ms, with the last arguments
- At 20 ms, with the first arguments
- Three times
> Each call restarts the quiet period, so the work runs once, 20 ms after the last call.

? What does this print?
```js
let timer;
function debounced(v) {
  clearTimeout(timer);
  timer = setTimeout(() => console.log("run", v), 20);
}
debounced(1);
debounced(2);
debounced(3);
```
+ `run 3`
- `run 1`
- `run 1`, `run 2`, `run 3`
> Each call cancels the pending timer and schedules a new one, so only the last call's work survives.

? Why inject `schedule` and `cancel` instead of calling `setTimeout` directly?
+ Tests can run scheduled jobs by hand, deterministically, without waiting
- `setTimeout` doesn't work in tests
- It makes the debounce faster
> With real time, boundary cases depend on timing races. An injected scheduler puts the test in control.

? What is `.cancel()` for?
- Running the pending work immediately
- Resetting the delay to zero
+ Dropping pending work, for example when a component is removed
> Without cancellation, work could still fire after the owner has gone.

? What does this print?
```js
function f() {
  return 1;
}
f.cancel = () => "cancelled";
console.log(f(), f.cancel());
```
+ `1 cancelled`
- It throws a `TypeError`
- `1 undefined`
> Functions are objects, so you can attach a method like `cancel` to the returned wrapper.
