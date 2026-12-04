---
title: Nested Loops
kind: theory_practice
---
=== theory
You can put a loop **inside** another loop. For every single round of the **outer** loop, the **inner** loop runs all of its rounds.

```js
for (let floor = 1; floor <= 2; floor++) {
  for (let room = 1; room <= 3; room++) {
    console.log(`Floor ${floor}, room ${room}`);
  }
}
// 2 floors x 3 rooms = 6 lines
```

A handy pattern is building a **row** as a string with the inner loop, then printing it when the row is finished:

```js
for (let row = 1; row <= 2; row++) {
  let line = "";
  for (let col = 1; col <= 4; col++) {
    line += "* ";
  }
  console.log(line); // * * * *
}
```

Use different counter names (`row`, `col`, or `i`, `j`) so the loops don't get mixed up.
=== task
Print a small **multiplication table** for the numbers `1` to `4`.

- The outer loop counts `row` from `1` to `4`.
- For each row, build a string `line` with an inner loop over `col` from `1` to `4`, adding `row * col` followed by a space.
- Print `line` after the inner loop.

Expected output:

```
1 2 3 4
2 4 6 8
3 6 9 12
4 8 12 16
```
=== hint
Start each row with `let line = "";` then inside the inner loop: `` line += `${row * col} `; ``
=== starter
// Your code here: outer loop for rows
  // inner loop for columns

=== solution
for (let row = 1; row <= 4; row++) {
  let line = "";
  for (let col = 1; col <= 4; col++) {
    line += `${row * col} `;
  }
  console.log(line);
}
=== tests
code | Uses two for loops | /for\s*\([\s\S]*for\s*\(/
code | Multiplies row by col | /\*/
nocode | Doesn't hard-code a row | /3 6 9 12/
output | Prints the 4x4 table | 1 2 3 4\n2 4 6 8\n3 6 9 12\n4 8 12 16
