## Discriminated unions
```ts
interface Fireball { kind: "fireball"; damage: number }
interface Heal { kind: "heal"; amount: number }
type Spell = Fireball | Heal;

function cast(spell: Spell): string {
  switch (spell.kind) {
    case "fireball":
      return `Hits for ${spell.damage}`;   // spell is a Fireball
    case "heal":
      return `Restores ${spell.amount}`;   // spell is a Heal
  }
}
```

## Exhaustive check with never
```ts
default: {
  const missing: never = spell;   // ✗ error if a case is missing
  throw new Error("Unhandled: " + JSON.stringify(missing));
}
```

## Custom type guards
```ts
function isPotion(item: Potion | Weapon): item is Potion {
  return "heals" in item;
}

if (isPotion(item)) { item.heals; }              // narrowed
const potions: Potion[] = items.filter(isPotion); // filter narrows too
```

## unknown vs any
| | `any` | `unknown` |
|---|---|---|
| Accepts any value | Yes | Yes |
| Use without checking | Yes (unsafe) | No, narrow first |

```ts
function openBox(contents: unknown): string {
  if (typeof contents === "string") return contents;
  if (Array.isArray(contents)) return `${contents.length} items`;
  return "Something strange";
}
```
