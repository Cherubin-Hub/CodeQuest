## Numeric enum
```ts
enum Speed {
  Slow,    // 0
  Normal,  // 1
  Fast,    // 2
}

let pace: Speed = Speed.Fast;
console.log(pace);        // 2
console.log(Speed[2]);    // Fast (reverse lookup)
```

## String enum
```ts
enum Mood {
  Happy = "happy",
  Grumpy = "grumpy",
}

function setMood(mood: Mood) {}
setMood(Mood.Happy);   // ✓
setMood("happy");      // ✗ only members are accepted
```

| | Numeric enum | String enum |
|---|---|---|
| Values | `0, 1, 2...` automatically | Written by you |
| Reverse lookup `E[0]` | Yes | No |
| Readable in logs | No | Yes |

## as const
```ts
const SEASONS = ["spring", "summer", "autumn", "winter"] as const;
type Season = (typeof SEASONS)[number];
// "spring" | "summer" | "autumn" | "winter"

const LIMITS = { min: 1, max: 9 } as const;
LIMITS.max = 10;   // ✗ read-only
```
`as const` makes values **readonly** and keeps their **literal types**.
