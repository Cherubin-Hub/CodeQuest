---
title: Read a ReferenceError
kind: theory_practice
---
=== theory
A ReferenceError often means a variable name is misspelled or has not been declared. JavaScript names are case-sensitive. `score`, `Score`, and `SCORE` are different names. Find the identifier mentioned by the error, compare it with its declaration, and fix the spelling instead of creating unrelated variables to hide the error.
=== task
Fix only the misspelled name in the log. The declared playerName should print Nova.
=== hint
Compare the capital N in playerName with the name in console.log.
=== starter
const playerName="Nova";
console.log(playername);
=== solution
const playerName = "Nova";
console.log(playerName);
=== tests
output | Reads the declared variable | Nova
=== quiz
? What does a `ReferenceError` usually mean?
- A string is missing a quote
+ A name is misspelled or was never declared
- A number was divided by zero
> JavaScript can't find a variable with that exact name.

? What happens when this runs?
```js
const score = 10;
console.log(Score);
```
- It prints `10`
- It prints `undefined`
+ It throws a `ReferenceError`
> Names are case sensitive. `Score` was never declared, only `score`.

? Which line correctly prints the variable declared as `let playerLevel = 3;`?
- `console.log(playerlevel);`
- `console.log(PlayerLevel);`
+ `console.log(playerLevel);`
> The name must match the declaration exactly, including every capital letter.

? The error says `heroName is not defined`, but you declared `heroNmae`. What's the best fix?
- Add a new variable `heroName` with any value
+ Fix the spelling so both names match
- Delete the `console.log`
> Fix the typo itself. Creating extra variables only hides the real problem.
