---
title: Converting to Numbers
kind: theory_practice
---
=== theory
Values often arrive as **text**, like a score typed into a form. `"120" + 30` gives `"12030"`, not `150`! Convert first:

| Tool            | Example                  | Result |
|-----------------|--------------------------|--------|
| `Number(x)`     | `Number("120")`          | `120`  |
| `Number(x)`     | `Number("12px")`         | `NaN`  |
| `parseInt(x)`   | `parseInt("12px")`       | `12`   |
| `parseFloat(x)` | `parseFloat("2.5 cups")` | `2.5`  |

`Number()` is strict: the whole string must be a number. `parseInt` and `parseFloat` read from the start and stop at the first character that doesn't fit (`parseInt` also drops the decimals).

When a conversion fails you get **`NaN`** ("Not a Number"). Weirdly, `typeof NaN` is `"number"`, and `NaN === NaN` is `false`! To spot it, use `Number.isNaN()`:

```js
const lives = Number("many");
console.log(lives);               // NaN
console.log(Number.isNaN(lives)); // true
```
=== task
Convert the text values into numbers:

- `coins` → `coinsText` converted with `Number()`
- `speed` → `speedText` converted with `parseFloat()`
- `level` → `levelText` converted with `parseInt()`
- `junkNumber` → `junkText` converted with `Number()`

Then print, each on its own line: `coins + 30`, `speed`, `level + 1`, and whether `junkNumber` is NaN (use `Number.isNaN`).

Expected output:

```
150
7.5
13
true
```
=== hint
`const speed = parseFloat(speedText);` and `console.log(Number.isNaN(junkNumber));`
=== starter
const coinsText = "120";
const speedText = "7.5 km/h";
const levelText = "12th";
const junkText = "lots";
// Your code here

=== solution
const coinsText = "120";
const speedText = "7.5 km/h";
const levelText = "12th";
const junkText = "lots";
const coins = Number(coinsText);
const speed = parseFloat(speedText);
const level = parseInt(levelText);
const junkNumber = Number(junkText);
console.log(coins + 30);
console.log(speed);
console.log(level + 1);
console.log(Number.isNaN(junkNumber));
=== tests
expr | coins is the number 120 | coins === 120
expr | speed is the number 7.5 | speed === 7.5
expr | level is the number 12 | level === 12
expr | junkNumber is NaN | Number.isNaN(junkNumber)
code | Uses Number.isNaN | /Number\.isNaN\s*\(/
output | Prints 150, 7.5, 13 and true | 150\n7.5\n13\ntrue
