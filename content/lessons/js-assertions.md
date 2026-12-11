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
