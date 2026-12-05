## Read-only ids, safe changes
```ts
interface Item {
  readonly id: number;
  name: string;
  rarity: "common" | "rare" | "legendary";
}

function updateItem(items: Item[], id: number, changes: Partial<Omit<Item, "id">>): boolean
```

## Tally with Record
```ts
const counts: Record<Rarity, number> = { common: 0, rare: 0, legendary: 0 };
counts[item.rarity] += item.qty;
```

## Discriminated union + exhaustive switch
```ts
type GameEvent =
  | { kind: "score"; points: number }
  | { kind: "ko"; by: string };

switch (event.kind) {
  case "score": return `+${event.points}`;
  case "ko": return `KO by ${event.by}`;
  default: {
    const unhandled: never = event; // error if a kind is missing
    return unhandled;
  }
}
```

## Generic class
```ts
class Store<T extends { id: string }> {
  private items: T[] = [];

  get(id: string): T | undefined {
    return this.items.find((item) => item.id === id);
  }

  list(): T[] {
    return [...this.items]; // a copy
  }
}

const book = new Store<Recipe>();
```
