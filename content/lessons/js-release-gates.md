---
title: Turn a Release Checklist into Explicit Gates
kind: theory_practice
---
=== theory
A release needs more evidence than a passing happy-path demo. Require automated checks, a successful build, tested keyboard flows, reviewed configuration, and a rollback plan. A checklist is a coordination tool, not proof that the underlying work was done. The exercise models whether required evidence is present; the accompanying final-project rubric requires performing those checks in a real project.
=== task
Write releaseReady(report) returning true only when tests, lint, build, keyboard, secretsReviewed, and rollbackPlan are each exactly true. Missing or truthy nonboolean values do not count.
=== hint
Use a list of required keys and every with an exact boolean comparison.
=== starter
function releaseReady(report){}
=== solution
function releaseReady(report) {
    return ["tests", "lint", "build", "keyboard", "secretsReviewed", "rollbackPlan"].every(key => report[key] === true);
}
=== tests
expr | Requires every gate explicitly | releaseReady({tests:true,lint:true,build:true,keyboard:true,secretsReviewed:true,rollbackPlan:true})
expr | Rejects missing or merely truthy evidence | !releaseReady({tests:true,lint:true,build:true})&&!releaseReady({tests:true,lint:true,build:true,keyboard:"yes",secretsReviewed:true,rollbackPlan:true})
=== quiz
? What does this print?
```js
const report = { tests: "yes", lint: 1 };
console.log(Boolean(report.tests), report.tests === true, report.lint === true);
```
- `true true true`
+ `true false false`
- `false false false`
> `"yes"` and `1` are truthy but not `true`. Strict comparison makes only real `true` count.

? What does `[].every(x => x === true)` evaluate to?
- `false`
+ `true`
- `undefined`
> `every` on an empty array is always true, so the list of required gates must be fixed in your code, not taken from the report.

? Which value of `report.keyboard` should count as passed?
+ `true`
- `"true"`
- `1`
> Only the boolean `true` is evidence. A missing or "truthy" value does not count.

? What does a completed checklist prove?
- That the work was done correctly
+ Nothing by itself; it coordinates, and the checks must actually be performed
> A checklist records claims. Evidence comes from running tests, builds and reviews.

? Why require a rollback plan before releasing?
- So the release can skip testing
- Because the build needs it
+ So you can quickly return to a working version if the release breaks something
> Even well-tested releases fail sometimes. A ready way back limits the damage.
