---
title: Formatting Output
kind: theory_practice
---
=== theory
You've been using **template literals** (strings in backticks) for a while. Time to unlock their full power!

**1. Any expression fits inside `${}`**: math, comparisons, combined variables:

```js
const coins = 40;
const bonus = 15;
console.log(`Wallet: ${coins + bonus} coins`); // Wallet: 55 coins
console.log(`Rich? ${coins + bonus >= 50}`);   // Rich? true
```

**2. Template literals can span several lines.** Press Enter inside the backticks and the line break becomes part of the string:

```js
const card = `Quest: Slime Hunt
Reward: 20 XP`;
console.log(card);
```

**3. Regular strings use the `\n` escape** to mean "new line": `"Line one\nLine two"` prints two lines.

Watch out: spaces at the start of a line inside backticks are kept, so don't indent the extra lines unless you want those spaces in the output.
=== task
Using **one single** `console.log` with a template literal, print exactly these three lines:

```
Hero: Nova
Level 7 -> 8
XP: 400
```

Rules:

- The next level must be calculated with `${level + 1}`
- The XP must be calculated with `${xp + bonus}`
- Use a multi-line template literal or `\n` for the line breaks
=== hint
Press Enter right inside the backticks after `Hero: ${hero}` and write the next line with no indentation.
=== starter
const hero = "Nova";
const level = 7;
const xp = 340;
const bonus = 60;
// Your code here: one console.log, three lines

=== solution
const hero = "Nova";
const level = 7;
const xp = 340;
const bonus = 60;
console.log(`Hero: ${hero}
Level ${level} -> ${level + 1}
XP: ${xp + bonus}`);
=== tests
code | Calculates the next level inside ${} | /\$\{\s*level\s*\+\s*1\s*\}/
code | Calculates the XP inside ${} | /\$\{\s*xp\s*\+\s*bonus\s*\}/
nocode | Uses only one console.log | /console\.log[\s\S]*console\.log/
output | Prints the three-line hero card | Hero: Nova\nLevel 7 -> 8\nXP: 400
