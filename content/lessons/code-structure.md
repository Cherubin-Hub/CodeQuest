---
title: Code Structure
kind: theory_practice
---
=== theory
A JavaScript program is a list of **statements**: small instructions that run one after another, top to bottom. Each statement usually ends with a **semicolon** `;`, like a full stop at the end of a sentence.

```js
console.log("Loading quest...");
console.log("Quest ready!");
```

Good habits:

- Put **one statement per line**, so your code is easy to read.
- End each statement with `;`. JavaScript can sometimes guess where a statement ends, but being explicit avoids surprises.

JavaScript is also **case sensitive**: `console.log` and `console.Log` are two different things. Only the lowercase version exists, so this line crashes:

```js
console.Log("Hi!"); // TypeError: console.Log is not a function
```
=== task
The starter code has a few problems: two statements are squeezed onto one line, and one uses the wrong capitalisation.

Fix it so that each statement sits on its own line, ends with a semicolon, and uses `console.log` (all lowercase). The program must print exactly:

```
Level 1
Player: Nova
Coins: 50
```
=== hint
Split the first line in two, and change `console.Log` to `console.log`.
=== starter
console.log("Level 1"); console.log("Player: Nova");
console.Log("Coins: 50");
=== solution
console.log("Level 1");
console.log("Player: Nova");
console.log("Coins: 50");
=== tests
nocode | No capitalised console.Log | /console\.Log/
nocode | One statement per line | /;[ \t]*console/
code | Every statement ends with a semicolon | /^(\s*console\.log\([^\n]*\);\s*)+$/
output | Prints the three lines | Level 1\nPlayer: Nova\nCoins: 50
