---
title: Naming Conventions
kind: theory_practice
---
=== theory
Good variable names make your code read like a story. JavaScript developers use **camelCase**: start lowercase, then capitalise the first letter of each new word.

```js
let playerName = "Kai";
let coffeeCupsToday = 3;
let isGameOver = false;
```

Some rules are enforced by JavaScript itself:

| Rule | ❌ Not allowed | ✅ Allowed |
|------|---------------|-----------|
| Can't start with a digit | `2ndPlayer` | `player2` |
| No spaces or dashes | `high score`, `high-score` | `highScore` |
| Not a reserved keyword | `let`, `const`, `if` | `letter`, `ifReady` |

Letters, digits, `_` and `$` are fine. Names are case sensitive too: `score` and `Score` are different variables.

Beyond the rules, pick **descriptive** names. `x` tells you nothing, but `bossHealth` tells you exactly what's stored.
=== task
Create three variables with descriptive camelCase names:

- `playerLevel` set to `7`
- `favoriteSnack` set to `"popcorn"`
- `hasShield` set to `true`

Then print them on one line with a single `console.log`. Expected output: `7 popcorn true`
=== hint
`const playerLevel = 7;` and then `console.log(playerLevel, favoriteSnack, hasShield);`
=== starter
// Create playerLevel, favoriteSnack and hasShield
// Your code here

=== solution
const playerLevel = 7;
const favoriteSnack = "popcorn";
const hasShield = true;
console.log(playerLevel, favoriteSnack, hasShield);
=== tests
expr | playerLevel is 7 | playerLevel === 7
expr | favoriteSnack is "popcorn" | favoriteSnack === 'popcorn'
expr | hasShield is true | hasShield === true
output | Prints 7 popcorn true | 7 popcorn true
