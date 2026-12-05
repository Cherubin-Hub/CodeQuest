---
title: Recap: Typed Functions
kind: mastery
---
=== theory
You can now describe a function completely: typed **parameters**, a **return type**, **optional** (`?`) and **default** parameters, **function types** like `(n: number) => string` for callbacks, and `void` for functions that only do something. Let's put all of it to work on an arcade high-score table.
=== task
Write four functions:

1. `addScore(scores: number[], points: number): number[]` returns a **new** array with `points` added at the end (`[...scores, points]`).
2. `bestScore(scores: number[]): number` returns the highest score (`Math.max(...scores)` works).
3. `formatScore(player: string, points: number, unit: string = "pts"): string` returns `"<player>: <points> <unit>"`.
4. `printEach(scores: number[], show: (points: number, rank: number) => void): void` calls `show` for every score with its rank (first score is rank `1`).

With the starter's calls, the program should print:
```
Best: 410 pts
Ari: 50 coins
#1: 120
#2: 340
#3: 90
#4: 410
```
=== hint
In `printEach`, `scores.forEach((points, i) => show(points, i + 1));` turns indexes into ranks.
=== starter
// Write addScore, bestScore, formatScore and printEach here

let scores: number[] = [120, 340, 90];
scores = addScore(scores, 410);

console.log(formatScore("Best", bestScore(scores)));
console.log(formatScore("Ari", 50, "coins"));
printEach(scores, (points, rank) => {
  console.log(`#${rank}: ${points}`);
});
=== solution
function addScore(scores: number[], points: number): number[] {
  return [...scores, points];
}

function bestScore(scores: number[]): number {
  return Math.max(...scores);
}

function formatScore(player: string, points: number, unit: string = "pts"): string {
  return `${player}: ${points} ${unit}`;
}

function printEach(scores: number[], show: (points: number, rank: number) => void): void {
  scores.forEach((points, i) => show(points, i + 1));
}

let scores: number[] = [120, 340, 90];
scores = addScore(scores, 410);

console.log(formatScore("Best", bestScore(scores)));
console.log(formatScore("Ari", 50, "coins"));
printEach(scores, (points, rank) => {
  console.log(`#${rank}: ${points}`);
});
=== tests
output | Prints the score table | Best: 410 pts\nAri: 50 coins\n#1: 120\n#2: 340\n#3: 90\n#4: 410
expr | addScore doesn't change the original array | (() => { const a = [1]; const b = addScore(a, 2); return a.length === 1 && b.length === 2 && b[1] === 2; })()
expr | unit defaults to "pts" | formatScore("Zed", 5) === "Zed: 5 pts"
typeerror | bestScore only takes numbers | bestScore(["100"]);
typeerror | show receives numbers | printEach([1], (points: string, rank: number) => {});
