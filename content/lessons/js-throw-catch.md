---
title: Throw and Recover from Errors
kind: theory_practice
---
=== theory
`throw new RangeError("...")` stops normal execution. A caller can recover with try/catch; a finally block runs on success or failure. Catch only when you can handle the failure, otherwise let it reach the caller. Validate before updating state so an invalid operation cannot partially succeed.
=== task
Write `divide(a,b)` that returns a/b, but throws a RangeError with message `Cannot divide by zero` for b=0. Write `safeDivide(a,b)` that returns `{ok:true,value}` on success or `{ok:false,error}` containing the error message on failure.
=== hint
Throw before dividing by zero. In the wrapper, return the success record from try and the error record from catch.
=== starter
function divide(a,b) {
  // Reject a zero denominator.
}
function safeDivide(a,b) {
  // Convert the operation into a result record.
}
=== solution
function divide(a, b) {
    if (b === 0)
        throw new RangeError("Cannot divide by zero");
    return a / b;
}
function safeDivide(a, b) {
    try {
        return { ok: true, value: divide(a, b) };
    }
    catch (e) {
        return { ok: false, error: e.message };
    }
}
=== tests
expr | Divides valid inputs | divide(9,3)===3 && safeDivide(-8,2).value===-4
expr | Throws the specified error | (() => { try { divide(1,0); return false; } catch(e) { return e instanceof RangeError && e.message==="Cannot divide by zero"; } })()
expr | Recovers with an error record | safeDivide(1,0).ok===false && safeDivide(1,0).error==="Cannot divide by zero" && safeDivide(0,2).ok===true

=== quiz
? What does this print?
```js
try {
  throw new RangeError("Too big");
  console.log("after");
} catch (e) {
  console.log(e.message);
}
```
- `after`
+ `Too big`
- `after`, then `Too big`
> `throw` stops normal execution right away, so `"after"` never prints and `catch` runs.

? When does a `finally` block run?
- Only when an error was thrown
- Only when no error was thrown
+ Both on success and on failure
> `finally` always runs after `try` (and `catch`, if one ran).

? What does `1 / 0` give in JavaScript?
+ `Infinity`
- It throws an error
- `NaN`
> Division by zero doesn't throw, which is why you add your own check and `throw`.

? Given `e = new RangeError("Cannot divide by zero")`, what is `e.message`?
- `"RangeError"`
+ `"Cannot divide by zero"`
- `"RangeError: Cannot divide by zero"`
> `message` holds just the text you passed; `e.name` is `"RangeError"`.

? Why validate **before** updating state?
- It makes the code shorter
+ So an invalid operation can't partly succeed and leave the data half-changed
- `throw` doesn't work after an update
> Check first, then change; an error thrown midway would leave inconsistent state.
