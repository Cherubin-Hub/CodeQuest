---
title: Quiz Score Cleanup
kind: mastery
---
=== theory
📝 **Messy score sheet!** A teacher pasted quiz scores as one line of text, with extra spaces and a few empty slots, and wants the class average.

Clean the text, handle the edges carefully and return results instead of printing them inside your functions.
=== task
Write two functions:

- `averageScore(text)` — `text` holds comma-separated scores such as `" 80, 90 ,, 70 "`. Trim each piece, skip empty pieces, convert the rest to numbers and **return** their average. Return `null` when there are no scores at all.
- `hasPassed(average)` — return `true` when `average` is `60` or more, otherwise `false` (also `false` for `null`).

Both functions must only return values. Then, outside the functions, print:

```js
console.log(averageScore(" 80, 90 ,, 70 "));
console.log(hasPassed(averageScore(" 80, 90 ,, 70 ")));
```

Expected output:

```
80
true
```
=== hint
`text.split(",")` gives you the pieces. Count the scores you keep in a loop, and check that count before dividing. The pass mark is an inclusive boundary.
=== starter
function averageScore(text) {
  // Your code here
}

function hasPassed(average) {
  // Your code here
}

console.log(averageScore(" 80, 90 ,, 70 "));
console.log(hasPassed(averageScore(" 80, 90 ,, 70 ")));
=== solution
function averageScore(text) {
    let total = 0;
    let count = 0;
    for (const piece of text.split(",")) {
        const cleaned = piece.trim();
        if (cleaned !== "") {
            total += Number(cleaned);
            count++;
        }
    }
    if (count === 0)
        return null;
    return total / count;
}

function hasPassed(average) {
    return average !== null && average >= 60;
}

console.log(averageScore(" 80, 90 ,, 70 "));
console.log(hasPassed(averageScore(" 80, 90 ,, 70 ")));
=== tests
output | Prints the average and the result | 80\ntrue
expr | Averages the cleaned scores | averageScore(" 80, 90 ,, 70 ") === 80 && averageScore("59") === 59
expr | Keeps zero scores | averageScore("0, 0") === 0 && averageScore(" 0 , 10") === 5
expr | Returns null when there are no scores | averageScore("") === null && averageScore(" , ,") === null
expr | Checks the pass boundary | hasPassed(60) === true && hasPassed(59) === false && hasPassed(100) === true
expr | Fails a missing average | hasPassed(null) === false
code | Splits the text | /\.split\(/
