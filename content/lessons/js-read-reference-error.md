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
