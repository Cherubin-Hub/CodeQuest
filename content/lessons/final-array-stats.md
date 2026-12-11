---
title: Final: Score Stats
kind: mastery
xp: 40
gems: 10
---
=== theory
📊 Every game has a leaderboard. Let's crunch a list of scores and find the lowest, the highest and the average, all with a single loop.
=== task
Write a function `stats(nums)` that takes an array of numbers and **returns** a string in this exact format:

```
Min: <smallest>, Max: <largest>, Avg: <average>
```

- Find the min and max **with a loop** (don't use `Math.min` or `Math.max`).
- The average must have exactly one decimal place (use `toFixed(1)`).
- For an empty array, return `null`: there is no minimum, maximum, or average to report.

Then print `stats(scores)` for the given array. Expected output:

```
Min: 7, Max: 45, Avg: 22.4
```
=== hint
Start with `let min = nums[0];` and `let max = nums[0];`, then compare every number and add it to a `sum`. Average: `(sum / nums.length).toFixed(1)`.
=== starter
const scores = [12, 45, 7, 30, 18];

function stats(nums) {
  // Your code here
}

console.log(stats(scores));
=== solution
const scores = [12, 45, 7, 30, 18];

function stats(nums) {
  if (nums.length === 0) return null;
  let min = nums[0];
  let max = nums[0];
  let sum = 0;
  for (const n of nums) {
    if (n < min) {
      min = n;
    }
    if (n > max) {
      max = n;
    }
    sum += n;
  }
  const avg = (sum / nums.length).toFixed(1);
  return `Min: ${min}, Max: ${max}, Avg: ${avg}`;
}

console.log(stats(scores));
=== tests
expr | Defines an empty-input result | stats([]) === null
nocode | Doesn't use Math.min or Math.max | /Math\.(min|max)/
expr | Works with one number | stats([5]) === 'Min: 5, Max: 5, Avg: 5.0'
expr | Works with negative numbers | stats([-2, 10, 3]) === 'Min: -2, Max: 10, Avg: 3.7'
expr | Works with all-large numbers | stats([100, 250, 175]) === 'Min: 100, Max: 250, Avg: 175.0'
output | Prints the score stats | Min: 7, Max: 45, Avg: 22.4
