---
title: while Loops
kind: theory_practice
---
=== theory
A `while` loop keeps running **as long as its condition is true**. Use it when you don't know in advance how many rounds you need:

```js
let hp = 10;
while (hp > 0) {
  console.log("HP:", hp);
  hp -= 4;
}
// HP: 10
// HP: 6
// HP: 2
```

⚠️ Make sure something inside the loop eventually makes the condition false — otherwise you've written an **infinite loop**! (CodeQuest stops your code after 3 seconds if that happens.)
=== task
You have `savings = 0`. Every week you save `15`.

Use a `while` loop to count how many `weeks` it takes until `savings` reaches **at least 100**. Then print:

```
Weeks needed: 7
```
=== hint
Loop while `savings < 100`. Inside: `savings += 15; weeks++;`
=== starter
let savings = 0;
let weeks = 0;
// Your while loop here

=== solution
let savings = 0;
let weeks = 0;
while (savings < 100) {
  savings += 15;
  weeks++;
}
console.log(`Weeks needed: ${weeks}`);
=== tests
code | Uses a while loop | /while\s*\(/
expr | weeks is 7 | weeks === 7
expr | savings is 105 | savings === 105
output | Prints weeks needed | Weeks needed: 7
=== quiz
? When does a `while` loop stop?
- After exactly 10 rounds
+ As soon as its condition is false
- When it reaches a `console.log`
> It checks the condition before every round and keeps going while it's true.

? What does this print?
```js
let hp = 10;
while (hp > 0) {
  console.log(hp);
  hp -= 4;
}
```
- `10`, `6`, `2`, `-2`
+ `10`, `6`, `2`
- `10`, `6`
> After printing `2`, `hp` becomes `-2`, so `hp > 0` is false and the loop ends.

? What's wrong with this loop?
```js
let n = 1;
while (n < 5) {
  console.log(n);
}
```
- It never runs
+ `n` never changes, so it loops forever
- `while` needs a semicolon after the condition
> Something inside the loop must eventually make the condition false, for example `n++`.

? What does this print?
```js
let total = 0;
let rounds = 0;
while (total < 20) {
  total += 8;
  rounds++;
}
console.log(rounds);
```
- `2`
+ `3`
- `20`
> `total` goes 8, 16, 24. It takes 3 rounds to reach at least 20.

? When is `while` a better fit than `for`?
+ When you don't know in advance how many rounds you need
- When you want to count from 1 to 10
- `while` loops are always better
> `while` shines when you loop "until something happens", like savings reaching a goal.
