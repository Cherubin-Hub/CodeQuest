---
title: Yield Values Lazily
kind: theory_practice
---
=== theory
A generator function uses `function*` and pauses at each yield. Calling it returns an iterator; the body starts when next() is called. A for...of loop consumes yielded values. Generators can represent a sequence without building the whole array up front, although a consumer can still exhaust memory by collecting a huge sequence.
=== task
Implement generator `range(start,end,step=1)` yielding start up to but excluding end. Require a positive finite step, otherwise throw RangeError on iteration. If start>=end, yield nothing.
=== hint
Validate the step when iteration begins, then use a for loop whose body yields the current value.
=== starter
function* range(start,end,step=1) {
  // Validate, then yield each value.
}
=== solution
function* range(start, end, step = 1) {
    if (!Number.isFinite(step) || step <= 0)
        throw new RangeError("Invalid step");
    for (let n = start; n < end; n += step)
        yield n;
}
=== tests
expr | Yields correct exclusive ranges | [...range(1,7,2)].join()==="1,3,5" && [...range(0,3)].join()==="0,1,2"
expr | Handles empty ranges and invalid steps | (()=>{let n=0;for(const s of [0,-1,Infinity])try{[...range(0,3,s)];}catch(e){if(e instanceof RangeError)n++;}return n===3&&[...range(4,4)].length===0;})()
=== quiz
? What does this print?
```js
function* gen() {
  console.log("start");
  yield 1;
}
const it = gen();
console.log("created");
console.log(it.next().value);
```
- `start`, `created`, `1`
- `created`, `1`
+ `created`, `start`, `1`
> Calling a generator only creates an iterator. The body starts running at the first `next()`.

? After yielding `1` and `2`, what does the third `next()` return?
```js
function* g() {
  yield 1;
  yield 2;
}
const it = g();
it.next();
it.next();
console.log(it.next());
```
+ `{ value: undefined, done: true }`
- `{ value: 2, done: true }`
- `undefined`
> When the body finishes, `next()` reports `done: true` with no value.

? What does this print?
```js
function* check(step) {
  if (step <= 0) throw new RangeError("bad step");
  yield step;
}
const it = check(0);
console.log("no error yet");
try {
  it.next();
} catch (e) {
  console.log(e.name);
}
```
+ `no error yet`, `RangeError`
- `RangeError`
- `no error yet`
> Validation inside the generator body runs on the first `next()`, not when the generator is called.

? Why must a step of `0` be rejected?
- It yields negative numbers
+ The value never grows, so the loop never ends
- It skips the start value
> With a zero step the current value never reaches the end, so iteration would continue forever.

? Does using a generator guarantee low memory use?
- Yes, values are never stored
+ No, a consumer like `[...range(0, 1e9)]` still builds a huge array
> The generator itself is lazy, but whoever collects its values can still use lots of memory.
