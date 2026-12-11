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
