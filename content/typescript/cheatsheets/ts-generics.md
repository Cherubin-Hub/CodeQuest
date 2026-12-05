## Generic function
```ts
function lastItem<T>(items: T[]): T | undefined {
  return items[items.length - 1];
}

lastItem([1, 2, 3]);         // T is number
lastItem<string>(["a"]);     // T written by hand
```

## Several type parameters
```ts
function mapAll<T, U>(items: T[], change: (item: T) => U): U[] {
  return items.map(change);
}
```

## Generic types
```ts
interface Crate<T> {
  label: string;
  contents: T;
}

type Outcome<T> = { ok: true; value: T } | { ok: false; error: string };

const box: Crate<number> = { label: "Bolts", contents: 12 };
```

## Constraints
```ts
function shout<T extends { title: string }>(thing: T): string {
  return thing.title.toUpperCase();
}

shout({ title: "Hi", extra: 1 });   // ✓
shout({ extra: 1 });                // ✗ no title
```

## keyof and T[K]
```ts
type Track = { title: string; plays: number };
type TrackField = keyof Track;   // "title" | "plays"

function readField<T, K extends keyof T>(obj: T, key: K): T[K] {
  return obj[key];
}
```

| Syntax | Meaning |
|---|---|
| `<T>` | A type parameter |
| `T extends X` | T must fit X |
| `keyof T` | Union of T's property names |
| `T[K]` | Type of property K in T |
