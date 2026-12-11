---
title: Quest Welcome Screen
kind: mastery
---
=== theory
🎮 **Game start!** Before a player begins their quest, the game prints a small welcome screen in the console.

Use what you know about `console.log`, comments, printing several values and clean code structure.
=== task
Write a program that prints exactly:

```
=== CodeQuest ===
Player: Nova
Level 1
Gems: 25
Ready to learn!
```

Rules:

- Start the program with a `//` comment that says what it does.
- Print `Level 1` by passing **two values** to `console.log`: the string `"Level"` and the number `1`.
- Print `Gems: 25` the same way: the string `"Gems:"` and the number `25`.
- Put one statement per line and end every statement with `;`.
=== hint
Each line of output needs its own `console.log(...)`. For the numbers, separate the text and the number with a comma: `console.log("Level", 1);`
=== starter
// Your code here
=== solution
// Prints the welcome screen for a new player
console.log("=== CodeQuest ===");
console.log("Player: Nova");
console.log("Level", 1);
console.log("Gems:", 25);
console.log("Ready to learn!");
=== tests
output | Prints the welcome screen | === CodeQuest ===\nPlayer: Nova\nLevel 1\nGems: 25\nReady to learn!
code | Starts with a comment | /^\s*\/\/[^\n]*\S/
code | Passes the level as a separate number | /"Level"\s*,\s*1\s*\)/
code | Passes the gems as a separate number | /"Gems:"\s*,\s*25\s*\)/
nocode | One statement per line | /;[ \t]*console/
nocode | Uses lowercase console.log | /console\.Log/
