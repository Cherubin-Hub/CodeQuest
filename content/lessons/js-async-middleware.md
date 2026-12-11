---
title: Compose Async Middleware
kind: theory_practice
---
=== theory
Middleware wraps the operation downstream: code before await next() runs outward-to-inward, and code after it runs inward-to-outward. Middleware can short-circuit by not calling next. Guard against multiple next calls, which otherwise repeat side effects. Each execution needs its own dispatch state so concurrent runs cannot corrupt one another.
=== task
Write `compose(middleware)` returning async `run(context)`. Each middleware receives `(context,next)`. Preserve wrapping order, support short-circuiting, propagate errors, and reject with Error when the same middleware calls next more than once. An empty chain resolves without work.
=== hint
Return a run function with its own last-dispatched index. Reject dispatch indices that have already been entered.
=== starter
function compose(middleware) {
  // Each run owns its dispatch index.
}
=== solution
function compose(middleware) {
    return async (context) => {
        let index = -1;
        async function dispatch(i) {
            if (i <= index)
                throw new Error("next called twice");
            index = i;
            const fn = middleware[i];
            if (fn)
                return await fn(context, () => dispatch(i + 1));
        }
        return dispatch(0);
    };
}
=== tests
expr | Wraps in the correct order | await (async()=>{const out=[];await compose([async(c,next)=>{c.push("a+");await next();c.push("a-");},async c=>c.push("b")])(out);return out.join()==="a+,b,a-";})()
expr | Allows short-circuiting | await (async()=>{let called=false;await compose([async()=>{},async()=>{called=true;}])({});return !called;})()
expr | Rejects duplicate next calls | await (async()=>{try{await compose([async(c,next)=>{await next();await next();}])({});return false;}catch(e){return e instanceof Error;}})()
expr | Runs independently | await (async()=>{const run=compose([async(c,next)=>{c.push(1);await next();},async c=>c.push(2)]),a=[],b=[];await Promise.all([run(a),run(b)]);return a.join()==="1,2"&&b.join()==="1,2";})()
=== quiz
? What does this print?
```js
async function a(next) {
  console.log("a in");
  await next();
  console.log("a out");
}
async function b(next) {
  console.log("b in");
  await next();
  console.log("b out");
}
a(() => b(async () => console.log("core")));
```
+ `a in`, `b in`, `core`, `b out`, `a out`
- `a in`, `a out`, `b in`, `b out`, `core`
- `a in`, `b in`, `core`, `a out`, `b out`
> Code before `next()` runs outer to inner, and code after it runs inner to outer, like nested layers.

? A middleware returns without calling `next`. What happens to the middleware after it?
- It runs anyway after the current one
+ It never runs
- The chain rejects with an error
> Not calling `next` is how middleware short-circuits, for example to answer from a cache.

? Why reject when one middleware calls `next` twice?
- `next` can only be awaited once
- It would make the chain return `undefined`
+ The downstream chain would run twice and repeat its side effects
> Running the inner middleware twice could save or send things twice, so it is treated as a bug.

? Why must each `run(context)` keep its own dispatch state?
- To save memory
- So middleware runs in reverse
+ So concurrent runs don't overwrite each other's progress
> A shared index would be advanced by two runs at once, skipping or repeating middleware.

? What does this print?
```js
async function outer(next) {
  try {
    await next();
  } catch (e) {
    console.log("outer saw", e.message);
  }
}
outer(async () => {
  throw new Error("inner");
});
```
- Nothing; the error is lost
+ `outer saw inner`
- It crashes with `inner`
> A rejection from downstream comes back through `await next()`, so outer middleware can catch it.
