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
=== quiz
? With nested loops, how often does the inner loop run all its rounds?
- Only once, in total
+ Once for every round of the outer loop
- Only on the last outer round
> The whole inner loop runs again on each outer round.

? How many lines does this print?
```js
for (let floor = 1; floor <= 2; floor++) {
  for (let room = 1; room <= 3; room++) {
    console.log(floor, room);
  }
}
```
- 3
- 5
+ 6
> 2 floors times 3 rooms each is 6 lines.

? What does this print?
```js
for (let row = 1; row <= 2; row++) {
  let line = "";
  for (let col = 1; col <= 3; col++) {
    line += "# ";
  }
  console.log(line);
}
```
+ Two lines, each with three `#`
- One line with six `#`
- Six lines with one `#` each
> The inner loop builds a row of 3, then the outer loop prints it. That happens twice.

? What is the last line this prints?
```js
for (let i = 1; i <= 2; i++) {
  for (let j = 1; j <= 3; j++) {
    console.log(i * j);
  }
}
```
- `3`
+ `6`
- `9`
> The last round has `i = 2` and `j = 3`, so it prints `2 * 3`.

? Why use different counter names like `row` and `col`?
- JavaScript needs exactly those names
+ So the two loops don't get mixed up
- It makes the loops faster
> Each loop needs its own counter. Reusing one name for both breaks the counting.
