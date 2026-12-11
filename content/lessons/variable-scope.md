---
title: Variable Scope
kind: theory_practice
---
=== theory
**Scope** decides where a variable can be seen and used.

| Scope | Where it's declared | Visible... |
| --- | --- | --- |
| Global | outside any function or block | everywhere |
| Function | inside a function | only inside that function |
| Block | with `let`/`const` inside `{ }` (if, for...) | only inside those braces |

```js
let playerName = "Nova";       // global

function showBadge() {
  const badge = "Gold";        // function scope
  console.log(playerName, badge); // Nova Gold
}

if (true) {
  let snack = "cookie";        // block scope
  console.log(snack);          // cookie
}

showBadge();
// console.log(badge); // error: badge is not defined
// console.log(snack); // error: snack is not defined
```

Inner code can read outer variables, but outer code can't peek inside. Keeping variables in the smallest scope you need avoids accidental clashes.
=== task
The global variable `coins` is given.

1. Write a function `spendCoins(price)` that creates a **local** variable `left` set to `coins - price` and **returns** it. Don't change `coins`.
2. Inside the given `if` block, create `const note = "Snack time!"` and print it **inside the block**.
3. After the `if` block, print `spendCoins(4)`, then print `coins`.

Expected output:

```
Snack time!
6
10
```

`left` and `note` must not exist outside their function/block.
=== hint
`function spendCoins(price) { const left = coins - price; return left; }`
=== starter
let coins = 10; // global scope

// Your code here: function spendCoins(price)

if (coins > 0) {
  // Your code here: block-scoped note, printed here
}

// Your code here: print spendCoins(4), then coins

=== solution
let coins = 10; // global scope

function spendCoins(price) {
  const left = coins - price;
  return left;
}

if (coins > 0) {
  const note = "Snack time!";
  console.log(note);
}

console.log(spendCoins(4));
console.log(coins);
=== tests
expr | spendCoins returns the coins left | spendCoins(3) === 7 && spendCoins(10) === 0
expr | Global coins is unchanged | coins === 10
expr | left stays inside the function | typeof left === 'undefined'
expr | note stays inside the block | typeof note === 'undefined'
output | Prints the note, 6 and 10 | Snack time!\n6\n10
=== quiz
? What happens when this runs?
```js
function showBadge() {
  const badge = "Gold";
}
showBadge();
console.log(badge);
```
- It prints `Gold`
- It prints `undefined`
+ It throws a `ReferenceError`
> `badge` lives only inside the function. Outside, it doesn't exist.

? What does this print?
```js
let playerName = "Nova";
function hello() {
  console.log(playerName);
}
hello();
```
+ `Nova`
- `undefined`
- A `ReferenceError`
> Inner code can read variables from outer scopes. `playerName` is global.

? A variable is declared with `let` inside an `if` block. Where can it be used?
- Everywhere in the file
+ Only inside that block's `{ }`
- Only after the `if` block
> `let` and `const` are block scoped: they live only inside the braces where they're declared.

? What does this print?
```js
const coins = 10;
function spend(price) {
  const left = coins - price;
  return left;
}
console.log(spend(3), coins);
```
- `7 7`
+ `7 10`
- `10 10`
> The function computes a new local value. `coins` itself is never changed.

? Why keep variables in the smallest scope you need?
+ To avoid accidental clashes with other code
- It makes numbers more precise
- Global variables can't hold strings
> Small scopes mean names can't leak out and collide with or overwrite other variables.
