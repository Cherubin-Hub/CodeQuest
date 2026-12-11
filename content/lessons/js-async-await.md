---
title: Write Async Functions with await
kind: theory_practice
---
=== theory
An async function always returns a Promise. `await` pauses that function until a value settles; it does not block the whole JavaScript runtime. Use sequential awaits when the second operation depends on the first. Return the final value instead of leaving a floating Promise that callers cannot observe.
=== task
Write async `loadProfile(loadUser, loadScore)`: await loadUser(), then call loadScore(user.id), and return `{name: user.name, score}`. Do not call loadScore until the user resolves.
=== hint
Await loadUser before reading its id. Await loadScore with that id, then return a new result record.
=== starter
async function loadProfile(loadUser, loadScore) {
  // The score request depends on the user.
}
=== solution
async function loadProfile(loadUser, loadScore) {
    const user = await loadUser();
    const score = await loadScore(user.id);
    return { name: user.name, score };
}
=== tests
expr | Uses the resolved user ID | await (async()=>{const calls=[];const r=await loadProfile(async()=>{calls.push("user");return {id:7,name:"Mia"};},async id=>{calls.push(id);return 42;});return r.name==="Mia"&&r.score===42&&calls.join()==="user,7";})()
expr | Stops when the first operation fails | await (async()=>{let called=false;try{await loadProfile(async()=>{throw new Error("failed");},async()=>{called=true;});return false;}catch{return !called;}})()

=== quiz
? What does `await` pause?
- The whole JavaScript program
+ Only the async function it's in
- Every Promise on the page
> Other code keeps running; only that function waits.

? When should you use two sequential `await`s?
+ When the second call needs the result of the first, like `user.id`
- Always; it is faster
- Never; always use `Promise.all`
> Dependent steps must run in order.

? What does this print?
```js
async function seven() {
  return 7;
}
console.log(seven() instanceof Promise);
```
- `false`
+ `true`
- `7`
> Async functions always return a Promise, even for a plain value.

? What's wrong with `const user = loadUser(); loadScore(user.id);` when `loadUser` returns a Promise?
- Nothing
+ `user` is a Promise, so `user.id` is `undefined`
- `loadScore` runs twice
> Await the Promise first: `const user = await loadUser();`.
