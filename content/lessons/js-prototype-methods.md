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
=== quiz
? What does this print?
```js
const proto = {
  greet() {
    return "hi " + this.name;
  },
};
const a = Object.create(proto);
a.name = "Ada";
console.log(a.greet(), Object.hasOwn(a, "greet"));
```
- `hi Ada true`
- `hi undefined false`
+ `hi Ada false`
> `greet` is found on the prototype, not copied. `this` is `a`, so it reads `a.name`.

? What does this print?
```js
const proto = { kind: "base" };
const a = Object.create(proto);
const b = Object.create(proto);
a.kind = "own";
console.log(a.kind, b.kind);
```
- `own own`
- `base base`
+ `own base`
> Assigning on `a` creates an own property that shadows the inherited one. `b` still reads from the prototype.

? What does this print?
```js
const proto = {};
const a = Object.create(proto);
proto.hello = () => "hello";
console.log(a.hello());
```
+ `hello`
- It throws `TypeError: a.hello is not a function`
- `undefined`
> `Object.create` links to the prototype instead of copying it, so later additions are visible.

? When you call `a.add(2)` and `add` lives on the prototype, what is `this` inside `add`?
+ `a`, the object before the dot
- The prototype object
- `undefined`
> `this` is set by how a method is called, not where it is stored, so each instance updates its own data.

? What does this print?
```js
class Score {
  add() {}
}
console.log(new Score().add === new Score().add);
```
- `false`
+ `true`
> Class methods live on `Score.prototype`, so every instance shares the same function.
