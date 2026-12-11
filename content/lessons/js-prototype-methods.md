---
title: Understand Prototype Delegation
kind: theory_practice
---
=== theory
Property lookup checks an object, then follows its prototype chain. Class methods normally live on the prototype and are shared by instances. Assigning a same-named property on one instance shadows the inherited property. `Object.create(proto)` creates an object delegating to proto; it does not copy the prototype’s properties.
=== task
Write `createScore(initial)` using Object.create with a shared `scoreMethods` prototype. Provide `add(points)` returning the new score and `value()` reading it. Each object stores its own points. Do not copy methods onto instances.
=== hint
Keep methods in scoreMethods. Object.create establishes delegation; assign only instance data afterward.
=== starter
const scoreMethods = {
  // Shared add and value methods.
};
function createScore(initial) {
  // Create an object delegating to scoreMethods.
}
=== solution
const scoreMethods = { add(points) {
        this.points += points;
        return this.points;
    }, value() {
        return this.points;
    } };
function createScore(initial) {
    const score = Object.create(scoreMethods);
    score.points = initial;
    return score;
}
=== tests
expr | Shares methods but not state | (()=>{const a=createScore(1),b=createScore(5);a.add(2);return a.value()===3&&b.value()===5&&a.add===b.add;})()
expr | Delegates rather than copying methods | (()=>{const a=createScore(0);return Object.getPrototypeOf(a)===scoreMethods&&!Object.hasOwn(a,"add")&&!Object.hasOwn(a,"value");})()
