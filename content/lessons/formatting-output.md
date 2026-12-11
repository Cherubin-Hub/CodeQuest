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
=== quiz
? What does this print?
```js
const coins = 40;
const bonus = 15;
console.log(`Wallet: ${coins + bonus} coins`);
```
- `Wallet: 4015 coins`
+ `Wallet: 55 coins`
- `Wallet: ${coins + bonus} coins`
> Any expression works inside `${}`. Both are numbers, so `+` adds them.

? What does this print?
```js
const hp = 30;
console.log(`Alive? ${hp > 0}`);
```
+ `Alive? true`
- `Alive? 30`
- `Alive? hp > 0`
> The comparison is evaluated first, and its result `true` is placed in the string.

? How many lines does this print?
```js
console.log("Line one\nLine two");
```
- One line, showing `\n`
+ Two lines
- Three lines
> `\n` is an escape that means "new line".

? What does this print?
```js
const card = `Quest: Slime
  Reward: 20 XP`;
console.log(card);
```
- Two lines, both starting at the left edge
+ Two lines, and the second starts with two spaces
- One line
> Line breaks **and** the spaces at the start of a line inside backticks are kept in the string.

? `level` is `7`. Which template literal prints `Next: 8`?
- `` `Next: ${level} + 1` ``
+ `` `Next: ${level + 1}` ``
- `` `Next: $level + 1` ``
> The whole calculation must be inside `${ }`. Outside it, `+ 1` is just text.
