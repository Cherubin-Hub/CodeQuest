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
