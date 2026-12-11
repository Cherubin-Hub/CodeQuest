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
=== quiz
? What does this print?
```js
console.log("Score", 10);
```
- `Score10`
+ `Score 10`
- `Score, 10`
> Values separated by commas are printed with one space between them.

? What does this print?
```js
console.log("A");
console.log("B");
```
- `AB` on one line
- `A B` on one line
+ `A` and `B` on separate lines
> Each call to `console.log` prints on a new line.

? Which line passes a string **and** a number to `console.log`?
- `console.log("Coins: 5");`
- `console.log("Coins:", "5");`
+ `console.log("Coins:", 5);`
> `"Coins: 5"` is one single string, and `"5"` in quotes is a string too. Only `5` without quotes is a number.

? What does this print?
```js
console.log("XP:", 120, "gems");
```
+ `XP: 120 gems`
- `XP:120gems`
- `XP:, 120, gems`
> Three values, each separated by a single space. The commas themselves are not printed.
