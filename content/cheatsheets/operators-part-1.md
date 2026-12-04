## Arithmetic
| Op   | Example  | Result |
|------|----------|--------|
| `+`  | `7 + 3`  | `10`   |
| `-`  | `7 - 3`  | `4`    |
| `*`  | `7 * 3`  | `21`   |
| `/`  | `7 / 2`  | `3.5`  |
| `%`  | `7 % 2`  | `1`    |
| `**` | `2 ** 3` | `8`    |

## Shortcuts
```js
x += 5;  x -= 5;  x *= 2;  x /= 2;
x++;     x--;
```

## Handy
```js
Math.floor(7 / 2);   // 3
n % 2 === 0;         // is n even?
```

## === vs ==
```js
7 === "7";   // false (type must match)
7 == "7";    // true  (converts first)
7 !== "7";   // true
```
Always prefer `===` and `!==`.
