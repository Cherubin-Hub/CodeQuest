---
title: Default Parameters
kind: theory_practice
---
=== theory
A parameter can have a **default value** that's used when the caller leaves it out:

```js
function greet(name = "stranger") {
  return `Hello, ${name}!`;
}

console.log(greet("Lin")); // Hello, Lin!
console.log(greet());      // Hello, stranger!
```

Without a default, a missing argument is `undefined`.
=== task
Write a function `levelUpMessage(name, level = 2)` that **returns**:

```
<name> reached level <level>!
```

Then print `levelUpMessage("Kai")` and `levelUpMessage("Mia", 5)` on separate lines.
=== hint
`` return `${name} reached level ${level}!`; ``
=== starter
// Write levelUpMessage here

=== solution
function levelUpMessage(name, level = 2) {
  return `${name} reached level ${level}!`;
}

console.log(levelUpMessage("Kai"));
console.log(levelUpMessage("Mia", 5));
=== tests
code | Uses a default parameter | /level\s*=\s*2/
expr | Default level is 2 | levelUpMessage('Kai') === 'Kai reached level 2!'
expr | Custom level works | levelUpMessage('Mia', 5) === 'Mia reached level 5!'
output | Prints both messages | Kai reached level 2!\nMia reached level 5!
=== quiz
? What does this print?
```js
function greet(name = "stranger") {
  return `Hello, ${name}!`;
}
console.log(greet());
```
- `Hello, !`
- `Hello, undefined!`
+ `Hello, stranger!`
> No argument was passed, so the default `"stranger"` is used.

? What does this print?
```js
function greet(name = "stranger") {
  return `Hello, ${name}!`;
}
console.log(greet("Lin"));
```
+ `Hello, Lin!`
- `Hello, stranger!`
- `Hello, Lin stranger!`
> When an argument is passed, it replaces the default.

? Without a default, what is a parameter that the caller leaves out?
- `null`
- `0`
+ `undefined`
> A missing argument becomes `undefined`.

? What does this print?
```js
function power(base, exp = 2) {
  return base ** exp;
}
console.log(power(3), power(2, 3));
```
- `9 6`
+ `9 8`
- `6 8`
> `power(3)` uses the default `exp = 2` (3² = 9). `power(2, 3)` passes `3` (2³ = 8).

? Which line gives `level` a default of `1`?
- `function start(level == 1) {}`
+ `function start(level = 1) {}`
- `function start(level: 1) {}`
> A default uses a single `=` right after the parameter name.
