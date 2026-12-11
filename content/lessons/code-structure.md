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
=== quiz
? In what order do the statements of a program run?
+ Top to bottom, one after another
- Bottom to top
- All at the same time
- Shortest line first
> Statements run in order, from the first line to the last.

? Why does this line crash?
```js
console.Log("Hi!");
```
- The text needs single quotes
- It is missing a semicolon
+ JavaScript is case sensitive, and `console.Log` doesn't exist
> Only the lowercase `console.log` exists. A capital `L` makes it a different name, so you get a `TypeError`.

? Which habit makes code easiest to read?
- Put as many statements as possible on one line
+ One statement per line, each ending with `;`
- Leave out every semicolon
> One statement per line keeps code readable, and ending each with `;` avoids surprises.

? What does the semicolon in `console.log("Ready");` mark?
- The start of a comment
+ The end of a statement
- A line break in the output
> Like a full stop at the end of a sentence, `;` ends a statement.
