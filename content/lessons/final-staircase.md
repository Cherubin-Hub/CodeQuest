---
title: Final: Number Staircase
kind: mastery
xp: 40
gems: 10
---
=== theory
🪜 Time to climb! This challenge mixes functions, nested loops and string building to draw a staircase made of numbers.
=== task
Write a function `staircase(n)` that **returns** a string with `n` rows:

- row 1 is `1`
- row 2 is `1 2`
- row 3 is `1 2 3`, and so on
- numbers in a row are separated by a single space (no space at the end of a row)
- rows are separated by a newline (`"\n"`), with no newline after the last row

Then print `staircase(4)`. Expected output:

```
1
1 2
1 2 3
1 2 3 4
```
=== hint
Use an outer loop for the rows and an inner loop for the numbers. Add `" "` only between numbers (`if (j < i)`) and `"\n"` only between rows (`if (i < n)`).
=== starter
function staircase(n) {
  let result = "";
  // Your code here: build each row with nested loops

  return result;
}

console.log(staircase(4));
=== solution
function staircase(n) {
  let result = "";
  for (let i = 1; i <= n; i++) {
    for (let j = 1; j <= i; j++) {
      result += j;
      if (j < i) {
        result += " ";
      }
    }
    if (i < n) {
      result += "\n";
    }
  }
  return result;
}

console.log(staircase(4));
=== tests
code | Uses nested loops | /for\s*\([\s\S]*for\s*\(/
expr | staircase(1) is a single step | staircase(1) === '1'
expr | staircase(3) has three rows | staircase(3) === '1\n1 2\n1 2 3'
expr | Works for bigger staircases | staircase(6).split('\n').length === 6 && staircase(6).endsWith('1 2 3 4 5 6')
output | Prints a 4-row staircase | 1\n1 2\n1 2 3\n1 2 3 4
