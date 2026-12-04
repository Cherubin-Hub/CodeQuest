## Creating arrays
```js
const loot = ["coin", "gem", "map"];
const mixed = ["Kai", 7, true];
const empty = [];
loot.length; // 3
```

## Reading items
```js
loot[0];               // "coin" (indexes start at 0)
loot[loot.length - 1]; // "map"  (last item)
loot[9];               // undefined
```

## Changing items
```js
loot[1] = "ruby"; // ✅ works even with const
loot = [];        // ❌ TypeError with const
```

## Adding & removing
| Method | Does | Returns |
|---|---|---|
| `push(x)` | add to end | new length |
| `pop()` | remove last | removed item |
| `unshift(x)` | add to start | new length |
| `shift()` | remove first | removed item |

## Finding
```js
loot.indexOf("gem");  // 1  (-1 if missing)
loot.includes("gem"); // true
loot.join(" | ");     // "coin | gem | map"
loot.join();          // "coin,gem,map"
```
