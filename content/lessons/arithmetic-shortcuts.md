---
title: Arithmetic Shortcuts
kind: theory_practice
---
=== theory
Updating a variable using its own value is so common that JavaScript has shortcuts:

| Long form    | Shortcut  |
|--------------|-----------|
| `x = x + 5`  | `x += 5`  |
| `x = x - 5`  | `x -= 5`  |
| `x = x * 2`  | `x *= 2`  |
| `x = x / 2`  | `x /= 2`  |
| `x = x + 1`  | `x++`     |
| `x = x - 1`  | `x--`     |

```js
let gems = 10;
gems += 5;  // 15
gems++;     // 16
```
=== task
Start with `let xp = 100;` then, **using only shortcut operators**:

1. add 50
2. double it
3. subtract 25
4. increase it by one with `++`

Print `xp` (it should be `276`).
=== hint
`xp += 50; xp *= 2; xp -= 25; xp++;`
=== starter
let xp = 100;
// Use shortcut operators

=== solution
let xp = 100;
xp += 50;
xp *= 2;
xp -= 25;
xp++;
console.log(xp);
=== tests
code | Uses += | /\+=/
code | Uses *= | /\*=/
code | Uses -= | /-=/
code | Uses ++ | /\+\+/
nocode | Doesn't write xp = xp ... | /xp\s*=\s*xp/
expr | xp is 276 | xp === 276
output | Prints 276 | 276
=== quiz
? Which shortcut means the same as `x = x + 5`?
- `x =+ 5`
+ `x += 5`
- `x++ 5`
> `+=` adds to the variable and stores the result back in it.

? What does this print?
```js
let gems = 10;
gems += 5;
gems++;
console.log(gems);
```
- `15`
+ `16`
- `11`
> `10 + 5` is `15`, then `++` adds one more: `16`.

? What does this print?
```js
let power = 3;
power *= 2;
power -= 1;
console.log(power);
```
+ `5`
- `4`
- `6`
> `3 * 2` is `6`, then `6 - 1` is `5`.

? Which line decreases `lives` by exactly one?
- `lives -= lives;`
- `lives = -1;`
+ `lives--;`
> `lives--` is short for `lives = lives - 1`. The others set `lives` to `0` or `-1`.

? What does this print?
```js
let n = 40;
n /= 4;
console.log(n);
```
- `36`
+ `10`
- `160`
> `/=` divides and stores the result: `40 / 4` is `10`.
