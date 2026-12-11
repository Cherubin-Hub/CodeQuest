---
title: Write an Assertion that Can Fail
kind: theory_practice
---
=== theory
A test must produce a visible failure when its condition is false. Logging a message while continuing to report success is not a useful assertion. Error messages should explain the violated expectation. This small assert helper is not a full testing framework; it introduces the contract used by tools such as node:test and browser test runners.
=== task
Write assert(condition,message) returning undefined for truthy conditions and throwing Error(message) for falsy conditions. Do not coerce a false condition into success.
=== hint
Throw an Error when the condition is not truthy.
=== starter
function assert(condition,message){}
=== solution
function assert(condition, message) {
    if (!condition)
        throw new Error(message);
}
=== tests
expr | Passes true conditions | assert(true,"unused")===undefined
expr | Throws a diagnostic failure | (()=>{try{assert(false,"expected a total");return false;}catch(e){return e instanceof Error&&e.message==="expected a total";}})()
=== quiz
? What does this print?
```js
function softAssert(ok, msg) {
  if (!ok) console.log("FAIL: " + msg);
}
softAssert(1 + 1 === 3, "math");
console.log("tests passed");
```
- `FAIL: math`
- `tests passed`
+ `FAIL: math`, then `tests passed`
> Logging doesn't stop anything, so the run still reports success. An assertion must throw.

? Which call should throw?
- `assert("0", "text")`
+ `assert(0, "count")`
- `assert([], "list")`
- `assert({}, "object")`
> `0` is falsy. The string `"0"`, empty arrays and objects are all truthy.

? Which message is most useful in a failing assertion?
- `"error"`
- `""`
+ `"expected total 10, got 12"`
> A good message says which expectation was violated, so the failure explains itself.

? Why throw an `Error` instead of a plain string?
+ An Error carries a stack trace and works with `instanceof Error`
- Strings cannot be thrown
- Errors are caught faster
> Test tools rely on Error objects to show where and why a check failed.
