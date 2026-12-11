---
title: Test Rejections Instead of Forgetting to Await
kind: theory_practice
---
=== theory
A test that starts an async operation without awaiting it may finish before a failure occurs. An assertion for rejection must await the operation and fail when it unexpectedly succeeds. Distinguish the expected error contract from unrelated failures. Test helpers should not swallow exceptions and then report a pass.
=== task
Write async rejectsWith(operation,message) returning true only when awaiting operation throws an Error with the exact message. Return false for success or a different error.
=== hint
Return false after a successful await; compare the caught error in catch.
=== starter
async function rejectsWith(operation,message){}
=== solution
async function rejectsWith(operation, message) {
    try {
        await operation();
        return false;
    }
    catch (error) {
        return error instanceof Error && error.message === message;
    }
}
=== tests
expr | Awaits and matches actual rejection | await rejectsWith(async()=>{await Promise.resolve();throw new Error("expected");},"expected")
expr | Fails on success and wrong errors | !(await rejectsWith(async()=>3,"expected"))&&!(await rejectsWith(async()=>{throw new Error("other");},"expected"))
=== quiz
? What does `test()` return?
```js
async function failsLater() {
  await null;
  throw new Error("expected");
}
function test() {
  try {
    failsLater();
    return "no error";
  } catch {
    return "caught";
  }
}
console.log(test());
```
- `"caught"`
+ `"no error"`
- It throws synchronously
> Without `await`, the call just returns a promise. The rejection happens later, after `try` has finished.

? What does this print?
```js
async function rejects(op) {
  try {
    await op();
  } catch {}
  return true;
}
rejects(async () => 3).then(console.log);
```
+ `true`
- `false`
- `3`
> The helper swallows the outcome and reports a pass even when the operation succeeds. A success must return `false`.

? Why does `try { await op(); } catch (e) { ... }` catch a rejection?
+ `await` turns the rejection into a throw at that line
- `try` catches every promise automatically
- `catch` waits for all pending promises
> Awaiting a rejected promise throws its reason inside the async function, so the surrounding `catch` sees it.

? Which check matches only an Error with exactly the expected message?
- `e.message.includes(message)`
- `String(e) === message`
+ `e instanceof Error && e.message === message`
> `includes` also accepts longer messages, and `String(e)` adds the `Error: ` prefix. Exact comparison on an Error fits the contract.

? What should `rejectsWith(async () => { throw "expected"; }, "expected")` return?
- `true`, since the text matches
+ `false`, since a string is not an Error
> The contract asks for an Error with that message. A thrown string has no `message` property.
