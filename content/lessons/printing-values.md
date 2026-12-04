---
title: Printing Multiple Values
kind: theory_practice
---
=== theory
`console.log` can print more than one value at a time. Separate them with commas and they're printed with a space in between:

```js
console.log("Level", 6);        // Level 6
console.log("XP:", 120, "gems"); // XP: 120 gems
```

Notice that **numbers** don't need quotes. Each call to `console.log` prints on a **new line**:

```js
console.log("First");
console.log("Second");
```
=== task
Print these two lines, passing **two values** to each `console.log` (a string and a number):

```
Lessons completed: 3
Streak days: 7
```
=== hint
`console.log("Lessons completed:", 3);`
=== starter
// Print two lines

=== solution
console.log("Lessons completed:", 3);
console.log("Streak days:", 7);
=== tests
output | Prints both lines | Lessons completed: 3\nStreak days: 7
code | Passes a number as a separate value | /,\s*3\s*\)/
