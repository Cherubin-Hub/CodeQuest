---
title: Adapt a Callback API to a Promise
kind: theory_practice
---
=== theory
A Promise constructor is useful when adapting an error-first callback API. Call resolve with the value on success and reject with the error on failure. The executor runs synchronously; settlement handlers run asynchronously. Do not wrap an API already returning a Promise just to add an unnecessary layer. The first settlement wins.
=== task
Write fromCallback(start) returning a Promise. start receives done(error,value). Reject when error is non-null/non-undefined; otherwise fulfill with value. Convert synchronous start throws to rejection as well.
=== hint
Call the adapter inside the Promise executor and choose resolve or reject in done.
=== starter
function fromCallback(start){}
=== solution
function fromCallback(start) {
    return new Promise((resolve, reject) => {
        start((error, value) => {
            if (error !== null && error !== undefined)
                reject(error);
            else
                resolve(value);
        });
    });
}
=== tests
expr | Adapts a successful callback | (await fromCallback(done=>done(null,0)))===0
expr | Preserves callback and startup failures | await(async()=>{const e=new Error("x");let n=0;for(const start of [done=>done(e),()=>{throw e;}])try{await fromCallback(start);}catch(err){if(err===e)n++;}return n===2;})()
=== quiz
? What does this print?
```js
console.log("a");
new Promise(resolve => {
  console.log("b");
  resolve();
}).then(() => console.log("d"));
console.log("c");
```
+ `a`, `b`, `c`, `d`
- `a`, `c`, `b`, `d`
- `a`, `b`, `d`, `c`
> The executor runs synchronously, so `b` prints right away. The `then` handler runs later, after the current code finishes.

? What does this print?
```js
const p = new Promise((resolve, reject) => {
  resolve(1);
  reject(new Error("late"));
  resolve(2);
});
p.then(v => console.log(v), e => console.log(e.message));
```
- `2`
- `late`
+ `1`
> The first settlement wins. Later `resolve` and `reject` calls are ignored.

? What does this print?
```js
new Promise(() => {
  throw new Error("boom");
}).catch(e => console.log("caught", e.message));
```
- Nothing; the error crashes the program
+ `caught boom`
- `caught undefined`
> A synchronous throw inside the executor rejects the promise, so `catch` receives it.

? A callback reports success with `done(null, 0)`. Which test correctly decides that it failed?
- `if (!value)`
- `if (error === undefined)`
+ `if (error != null)`
> Success is signalled by a missing error, not by the value. `!value` would treat the valid result `0` as a failure.

? Should you wrap `fetch(url)` in `new Promise(...)`?
+ No, it already returns a promise
- Yes, so errors become rejections
- Yes, otherwise it cannot be awaited
> The Promise constructor is for adapting callback APIs. Wrapping an existing promise only adds an extra layer.
