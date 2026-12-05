## Parameters and return type
```ts
function tripCost(km: number, pricePerKm: number): number {
  return km * pricePerKm;
}
```
Parameters must be annotated. The return type goes after `)`.

## Optional and default parameters
```ts
function brew(drink: string, shots: number = 1, milk?: string): string {
  if (milk) {
    return `${drink} x${shots} with ${milk}`;
  }
  return `${drink} x${shots}`;
}
```
| Syntax | If left out | Inside the function |
|---|---|---|
| `shots: number = 1` | Uses `1` | Always a `number` |
| `milk?: string` | `undefined` | Check before use |

Optional and default parameters go after required ones.

## Function types
```ts
const toWarp: (speed: number) => number = (speed) => speed * 10;

function boostAll(speeds: number[], boost: (speed: number) => number): number[] {
  return speeds.map(boost);
}
```
Inline callbacks get their parameter types from the function type.

## void
```ts
function ringBell(platform: number): void {
  console.log(`Ding! Platform ${platform}`);
}
```
`void` = returns nothing useful. `never` = never finishes (e.g. always throws).
