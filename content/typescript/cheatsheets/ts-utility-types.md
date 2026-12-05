## Starting type
```ts
type Plant = { id: number; name: string; water?: number };
```

## Partial
```ts
function updatePlant(plant: Plant, changes: Partial<Plant>): Plant {
  return { ...plant, ...changes };
}

updatePlant(fern, { name: "Big Fern" });   // ✓ only what changed
```

## Pick and Omit
```ts
type PlantLabel = Pick<Plant, "name">;          // { name: string }
type NewPlant = Omit<Plant, "id">;              // { name: string; water?: number }
type Small = Pick<Plant, "id" | "name">;        // several keys with |
```

## Record
```ts
type Room = "kitchen" | "office";

const plantsPerRoom: Record<Room, number> = { kitchen: 3, office: 1 };
const scores: Record<string, number> = {};
```
With a literal union as keys, every key must be present.

## Readonly and Required
```ts
const cactus: Readonly<Plant> = { id: 1, name: "Cactus" };
cactus.name = "Spiky";   // ✗ read-only

const full: Required<Plant> = { id: 2, name: "Ivy", water: 4 };   // water is required now
```

| Utility | What it does |
|---|---|
| `Partial<T>` | Every property optional |
| `Required<T>` | Every property required |
| `Readonly<T>` | Every property read-only |
| `Pick<T, K>` | Keep only keys K |
| `Omit<T, K>` | Drop keys K |
| `Record<K, V>` | Keys K, each with a V value |
