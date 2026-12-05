## The Crate shape
```ts
interface Crate {
  readonly id: number;
  label: string;
  kg: number;
  fragile?: boolean;
}

const hold: Crate[] = [{ id: 1, label: "Moon rocks", kg: 120 }];
```

## Functions over Crate[]
```ts
function totalWeight(crates: Crate[]): number {
  return crates.reduce((sum, c) => sum + c.kg, 0);
}

function crateLabel(crates: Crate[], id: number): string {
  const crate = crates.find((c) => c.id === id);
  return crate ? crate.label : "Unknown crate";   // find may return nothing
}
```

## Optional and readonly
| Property | Meaning |
|---|---|
| `readonly id: number` | Set once, `crate.id = 7` is an error |
| `fragile?: boolean` | May be left out (then it's `undefined`) |

## Extending for special crates
```ts
interface HazardousCrate extends Crate {
  hazard: string;
}

const acid: HazardousCrate = { id: 4, label: "Comet acid", kg: 40, hazard: "corrosive" };
hold.push(acid);   // still a Crate
```

## Printing with void
```ts
function printManifest(crates: Crate[]): void {
  for (const c of crates) {
    console.log(`#${c.id} ${c.label}: ${c.kg} kg`);
  }
}
```
