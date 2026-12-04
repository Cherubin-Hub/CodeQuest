---
title: Recap: High Scores
kind: mastery
---
=== theory
🏆 Recap time! You can walk through an array three ways: a classic `for` loop with an index (`arr[i]`), `arr.forEach((item, index) => ...)`, or `for (const item of arr)`. Pair any of them with an `if` and an accumulator variable to count or add up only the items you care about.
=== task
Write two functions that take an array of scores and a `limit`:

- `countAbove(list, limit)` **returns** how many scores are **greater than** `limit` (equal doesn't count)
- `sumAbove(list, limit)` **returns** the sum of those scores

Use a loop of your choice inside each function. Then use them on `scores` with a limit of `1000` and print:

```
3 scores above 1000
Their total: 4850
```
=== hint
Inside the function: `let count = 0; for (const score of list) { if (score > limit) { count++; } } return count;`
=== starter
const scores = [820, 1450, 990, 2100, 1300, 760];

// Write countAbove(list, limit)

// Write sumAbove(list, limit)

// Print the two lines

=== solution
const scores = [820, 1450, 990, 2100, 1300, 760];

function countAbove(list, limit) {
  let count = 0;
  for (const score of list) {
    if (score > limit) {
      count++;
    }
  }
  return count;
}

function sumAbove(list, limit) {
  let sum = 0;
  for (const score of list) {
    if (score > limit) {
      sum += score;
    }
  }
  return sum;
}

console.log(`${countAbove(scores, 1000)} scores above 1000`);
console.log(`Their total: ${sumAbove(scores, 1000)}`);
=== tests
code | Uses a loop | /\bfor\s*\(|\.forEach\(/
expr | countAbove works on scores | typeof countAbove === 'function' && countAbove(scores, 1000) === 3
expr | countAbove works on other inputs | countAbove([5, 10, 15], 9) === 2 && countAbove([1000, 1001], 1000) === 1 && countAbove([], 0) === 0
expr | sumAbove works | typeof sumAbove === 'function' && sumAbove(scores, 1000) === 4850 && sumAbove([5, 10, 15], 9) === 25 && sumAbove([1, 2], 5) === 0
output | Prints both lines | 3 scores above 1000\nTheir total: 4850
