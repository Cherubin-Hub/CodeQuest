---
title: Await Repeated Work in Order
kind: theory_practice
---
=== theory
Array.forEach ignores callback return values, so forEach(async ...) does not give the caller a Promise for all work. Use for...of with await for sequential tasks, or map plus Promise.all for independent concurrent work. Decide which ordering and failure behavior the application needs before choosing syntax.
=== task
Write async mapSequential(items,transform) returning transformed values in input order. Finish each transform before starting the next and stop on failure. Pass value and index.
=== hint
Use an indexed loop whose body awaits transform before advancing.
=== starter
async function mapSequential(items,transform){}
=== solution
async function mapSequential(items, transform) {
    const out = [];
    for (let i = 0; i < items.length; i++)
        out.push(await transform(items[i], i));
    return out;
}
=== tests
expr | Finishes one operation before starting another | await(async()=>{const trace=[];const out=await mapSequential([2,4],async(v,i)=>{trace.push("start"+i);await Promise.resolve();trace.push("end"+i);return v*2;});return trace.join()==="start0,end0,start1,end1"&&out.join()==="4,8";})()
expr | Stops after the first failure | await(async()=>{let n=0;try{await mapSequential([1,2,3],async()=>{if(++n===2)throw new Error("stop");});return false;}catch{return n===2;}})()
=== quiz
? What does this print?
```js
const r = [1, 2].forEach(async x => x * 2);
console.log(r);
```
- `[ 2, 4 ]`
- `Promise { <pending> }`
+ `undefined`
> `forEach` ignores what the callback returns and always returns `undefined`, so there is nothing to await.

? What does this print?
```js
async function run() {
  [1, 2].forEach(async x => {
    await null;
    console.log("item", x);
  });
  console.log("done");
}
run();
```
+ `done`, `item 1`, `item 2`
- `item 1`, `item 2`, `done`
- `item 1`, `done`, `item 2`
> Each async callback pauses at `await`, and `forEach` doesn't wait, so `done` prints first.

? What does this print?
```js
async function run() {
  for (const x of [1, 2]) {
    await null;
    console.log("item", x);
  }
  console.log("done");
}
run();
```
- `done`, `item 1`, `item 2`
+ `item 1`, `item 2`, `done`
- `item 2`, `item 1`, `done`
> `await` inside `for...of` pauses the whole loop, so each step finishes before the next one and before `done`.

? What does `await Promise.all(items.map(transform))` do?
- Runs the transforms one after another
- Returns results in the order they finish
+ Starts all transforms at once and returns results in input order
> `map` starts every call immediately. `Promise.all` keeps input order but does not make the work sequential.

? In a sequential loop over three items, the second transform rejects. What happens to the third?
- It still runs, and its result is dropped
+ It never starts
- It runs first next time
> The rejection is thrown at the `await`, which leaves the loop before the third transform is called.
