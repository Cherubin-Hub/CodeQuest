## Object types
```ts
let potion: { name: string; heals: number } = { name: "Red Flask", heals: 25 };
```
| Object literal | Result |
|---|---|
| Missing a property | Error |
| Wrong property type | Error |
| Extra property | Error |

## Type aliases
```ts
type Train = { name: string; seats: number };
type Minutes = number;
type Timetable = Train[];

const express: Train = { name: "Silver Arrow", seats: 300 };
```
`type Name = ...` names any type. Capitalised by convention.

## Optional properties
```ts
type Song = { title: string; featuring?: string };

function credits(song: Song): string {
  if (song.featuring) {
    return `${song.title} ft. ${song.featuring}`;
  }
  return song.title;
}
```
`?` means it may be missing (`undefined`). Check it before use.

## readonly
```ts
type Badge = { readonly code: string; points: number };
const days: readonly string[] = ["Mon", "Tue"];
```
| Code | Allowed? |
|---|---|
| `badge.points = 20` | Yes |
| `badge.code = "X"` | No |
| `days.push("Wed")` | No |
| `days.forEach(...)` | Yes |
