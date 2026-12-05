## Declaring an interface
```ts
interface Pet {
  name: string;
  age: number;
  nickname?: string;    // optional
  readonly id: number;  // can't be reassigned
}

const mochi: Pet = { id: 1, name: "Mochi", age: 2 };
```

## interface vs type
```ts
interface Tile { x: number; y: number }
type Tile2 = { x: number; y: number };
type Score = number;   // only `type` can name non-objects
```
| | `interface` | `type` |
|---|---|---|
| Object shapes | Yes | Yes |
| Other types (`number`, `string[]`...) | No | Yes |
| Extend with | `extends` | `&` |

## Extending
```ts
interface Player { name: string; score: number }
interface Champion extends Player { title: string }

const ace: Champion = { name: "Zed", score: 10, title: "Ace" };
const p: Player = ace;   // a Champion is also a Player
```

## Intersections
```ts
type Ship = { name: string };
type Armed = { lasers: number };
type Warship = Ship & Armed;   // has name AND lasers
```

## Index signatures
```ts
interface Scoreboard {
  [player: string]: number;
}

const board: Scoreboard = { Ada: 120 };
board["Lin"] = 95;       // any string key
board["Bo"] = "high";    // ✗ values must be numbers
```
