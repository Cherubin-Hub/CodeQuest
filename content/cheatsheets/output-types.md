## Template literals
```js
const xp = 340;
console.log(`XP: ${xp + 60}`);   // any expression inside ${}
const card = `Line one
Line two`;                        // multi-line (don't indent!)
console.log("A\nB");              // \n = new line
console.log(`Price: $${4.5}`);    // $ before ${} prints a dollar sign
```

## typeof
| Value        | `typeof`      |
|--------------|---------------|
| `42`, `NaN`  | `"number"`    |
| `"hi"`       | `"string"`    |
| `true`       | `"boolean"`   |
| no value     | `"undefined"` |
| `null`       | `"object"`    |

## To numbers
```js
Number("120");        // 120
Number("12px");       // NaN (strict)
parseInt("12th");     // 12  (stops at first non-digit, no decimals)
parseFloat("7.5 km"); // 7.5
Number.isNaN(Number("lots")); // true (NaN === NaN is false!)
```

## To strings & booleans
```js
String(42);           // "42"
(4.5).toFixed(2);     // "4.50" (a string, rounds)
Boolean(0);           // false (falsy: 0, "", null, undefined, NaN, false)
Boolean("0");         // true
```
