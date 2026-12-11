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
