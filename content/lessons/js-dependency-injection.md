---
title: Test a Side Effect through an Injected Boundary
kind: theory_practice
---
=== theory
Dependency injection means passing a collaborator rather than hard-coding it. A function that receives sendEmail can be tested without sending mail. Test doubles should implement the promised interface and record calls; they should not require network timing. Keep tests focused on observable behavior, including whether invalid input prevented side effects.
=== task
Write notifyUser(user,send). Reject with Error before calling send when user.email is absent or not a nonempty string. Otherwise await send({to:user.email,message:"Welcome"}) and return its result. Do not actually send messages; send is injected.
=== hint
Validate first, then await the provided collaborator.
=== starter
async function notifyUser(user,send){}
=== solution
async function notifyUser(user, send) {
    if (!user || typeof user.email !== "string" || !user.email.trim())
        throw new Error("Missing email");
    return await send({ to: user.email, message: "Welcome" });
}
=== tests
expr | Calls the boundary with an explicit payload | await(async()=>{let got;const result=await notifyUser({email:"a@example.test"},async value=>{got=value;return "queued";});return result==="queued"&&got.to==="a@example.test"&&got.message==="Welcome";})()
expr | Rejects before side effects | await(async()=>{let calls=0;try{await notifyUser({},()=>calls++);return false;}catch{return calls===0;}})()
=== quiz
? What does dependency injection mean here?
- Importing `sendEmail` at the top of the file
+ Passing the collaborator, like `send`, in as an argument
- Calling `send` inside a `try` block
> When the function receives `send`, a test can pass a fake that records calls instead of sending mail.

? What does this print?
```js
const calls = [];
const fakeSend = async msg => {
  calls.push(msg);
  return "queued";
};
fakeSend({ to: "a@example.test" }).then(r => console.log(r, calls.length));
```
- `undefined 1`
+ `queued 1`
- `queued 0`
> The fake implements the same interface (async, returns a result) and records each call for later checks.

? Which user should be rejected before `send` is called?
- `{ email: "a@example.test" }`
- `{ email: "b@example.test", name: "" }`
+ `{ email: "" }`
> An empty email is not a nonempty string. Validation must happen before the side effect.

? What does this print?
```js
async function f() {
  throw new Error("invalid");
}
const p = f();
console.log("still running");
p.catch(e => console.log(e.message));
```
- `invalid`, then `still running`
+ `still running`, then `invalid`
- It crashes at `f()`
> A throw inside an async function becomes a rejected promise; it is not thrown at the call site.

? Why shouldn't a test double wait on a real network or timer?
- Fakes are not allowed to be async
- Real timers can't be used in Node
+ Tests would become slow and flaky, depending on things outside the code under test
> A good double answers immediately and deterministically, so the test checks only observable behavior.
