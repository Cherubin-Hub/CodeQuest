---
title: New Player Setup
kind: mastery
---
=== theory
🧙 **New player joined!** The game stores a profile for every player and shows a short summary card.

Combine `let`, `const`, strings, numbers, booleans and empty values to build it.
=== task
The starter gives you `playerName` and a `bonusInput` that arrived as **text**.

1. Declare `coins` with `let`, starting at `50`.
2. Create a constant `bonus` holding `bonusInput` converted to a **number**.
3. Add `bonus` to `coins` (reassign `coins`, don't create a new variable).
4. Create a constant `isVip` set to `false`.
5. Declare `currentQuest` with `let` and set it to `null` on purpose.
6. Print the card. The first line must use a **template literal** with `playerName` and `coins`; the second line passes several values to one `console.log`.

Expected output:

```
Nova has 75 coins
VIP: false | Quest: null
```

Don't type `75` yourself — let the variables do the work.
=== hint
`Number(bonusInput)` turns `"25"` into `25`. Then `coins = coins + bonus;`. For the second line: `console.log("VIP:", isVip, "| Quest:", currentQuest);`
=== starter
const playerName = "Nova";
const bonusInput = "25";
// Your code here

=== solution
const playerName = "Nova";
const bonusInput = "25";
let coins = 50;
const bonus = Number(bonusInput);
coins = coins + bonus;
const isVip = false;
let currentQuest = null;
console.log(`${playerName} has ${coins} coins`);
console.log("VIP:", isVip, "| Quest:", currentQuest);
=== tests
expr | bonus is the number 25 | bonus === 25
expr | coins ends at 75 | coins === 75
expr | isVip is false and currentQuest is null | isVip === false && currentQuest === null
code | Declares coins with let and reassigns it | /let\s+coins\s*=\s*50[\s\S]*\bcoins\s*(=|\+=)/
code | Uses a template literal with playerName | /`[^`]*\$\{\s*playerName\s*\}/
nocode | Doesn't hard-code 75 | /75/
output | Prints the profile card | Nova has 75 coins\nVIP: false | Quest: null
