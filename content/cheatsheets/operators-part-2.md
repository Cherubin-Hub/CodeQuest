## Logical
| Op | Name | True when… |
|----|------|------------|
| `&&` | AND | both sides are true |
| `\|\|` | OR | at least one side is true |
| `!` | NOT | flips true ↔ false |

## Truthy & falsy
Falsy: `false` `0` `""` `null` `undefined` `NaN`. Everything else is truthy.
```js
!!"0";    // true
!!0;      // false
```

## Defaults
```js
name || "Guest";   // replaces ANY falsy value (0, "" too)
volume ?? 50;      // replaces only null / undefined
0 || 50;           // 50
0 ?? 50;           // 0
```

## Type coercion
```js
"5" + 1;        // "51" (+ joins strings)
"5" - 1;        // 4    (- * / % convert to numbers)
true + 1;       // 2
Number("5") + 1; // 6  (convert explicitly!)
```
