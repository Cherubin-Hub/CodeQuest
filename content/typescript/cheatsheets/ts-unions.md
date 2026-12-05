## Union types
```ts
let locker: number | string = 12;
locker = "B4";     // fine
locker = true;     // ✗ not in the union
```
Without narrowing, you can only use what **every** member supports.

## Literal types
```ts
type Difficulty = "easy" | "normal" | "hard";
type DiceRoll = 1 | 2 | 3 | 4 | 5 | 6;

const mode = "easy";            // type "easy"
let pick: Difficulty = "hard";  // annotate let, or it widens to string
```

## Narrowing
| Check | Narrows to |
|---|---|
| `typeof x === "string"` | `string` |
| `typeof x === "number"` | `number` |
| `"wheels" in bot` | members with a `wheels` property |
| `Array.isArray(x)` | the array member |
| `x !== null` | everything except `null` |

```ts
function priceTag(price: number | string): string {
  if (typeof price === "number") {
    return `${price.toFixed(2)} coins`;
  }
  return price.toUpperCase();   // only string is left
}
```

## null and undefined
```ts
function waterNote(lastWatered: string | null): string {
  if (lastWatered === null) {
    return "Never watered";
  }
  return `Watered on ${lastWatered}`;
}
```

## ?. and ??
```ts
plant.tag?.color             // undefined if tag is missing
plant.tag?.color ?? "none"   // fallback for null / undefined
0 ?? 5                       // 0  (?? keeps 0 and "")
0 || 5                       // 5  (|| replaces them)
```
