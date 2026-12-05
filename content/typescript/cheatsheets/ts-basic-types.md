## Primitives
```ts
let title: string = "Pixel Raiders";
let score: number = 9800;
let online: boolean = true;
```
| Type | Values |
|---|---|
| `string` | `"text"`, template strings |
| `number` | `42`, `3.5`, `-1` |
| `boolean` | `true`, `false` |
| `bigint` | `10n` (rare) |
| `symbol` | `Symbol("id")` (rare) |

Always lowercase: `string`, not `String`.

## Arrays
```ts
const levels: number[] = [1, 2, 3];
const songs: string[] = [];
const temps: Array<number> = [18, 21];
```
`number[]` and `Array<number>` mean the same. Annotate arrays that start empty.

## Tuples
```ts
let departure: [string, number] = ["Harbor Line", 7];
const [line, minutes] = departure;
```
Fixed length, fixed type per position. Needs an explicit annotation.

## any
```ts
let prize: any = "100";
prize.fly(); // no error, crashes at runtime
```
`any` turns checking off. Avoid it; prefer a real type (`unknown` comes later).
