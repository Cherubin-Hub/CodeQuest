---
title: String Enums
kind: theory_practice
---
=== theory
Numbers like `2` aren't very readable in a log. In a **string enum**, you give every member its own text value:

```ts
enum Plan {
  Free = "free",
  Pro = "pro",
  Team = "team",
}

console.log(Plan.Pro); // pro
```

Now the value is meaningful wherever it shows up: in the Console, in saved data, or sent to a server. String enums don't count up automatically, so every member needs a value, and they have no reverse lookup like `Plan[1]`.

String enums are strict: even text that matches a member's value is rejected. You have to go through the enum:

```ts
function upgrade(to: Plan) {}
upgrade(Plan.Team);
upgrade("team"); // ✗ "team" is not assignable to Plan
```

That strictness is the point: every use of an option goes through one name, so renaming it or searching for it is easy.
=== task
1. Create a string enum `Rarity` with the members `Common = "common"`, `Rare = "rare"` and `Epic = "epic"`.
2. Change the `rarity` parameter of `describeLoot` from `string` to `Rarity`.
3. Update the two calls to use `Rarity.Common` and `Rarity.Epic`.

The program should still print:
`Iron Sword [common]`
`Dragon Scale [epic]`
=== hint
Each member needs `= "value"`. Then call `describeLoot("Iron Sword", Rarity.Common)`.
=== starter
// 1. Create the Rarity string enum here

function describeLoot(name: string, rarity: string): string {
  return `${name} [${rarity}]`;
}

console.log(describeLoot("Iron Sword", "common"));
console.log(describeLoot("Dragon Scale", "epic"));
=== solution
enum Rarity {
  Common = "common",
  Rare = "rare",
  Epic = "epic",
}

function describeLoot(name: string, rarity: Rarity): string {
  return `${name} [${rarity}]`;
}

console.log(describeLoot("Iron Sword", Rarity.Common));
console.log(describeLoot("Dragon Scale", Rarity.Epic));
=== tests
output | Prints both loot lines | Iron Sword [common]\nDragon Scale [epic]
code | Declares the Rarity enum | /enum\s+Rarity\b/
expr | Members hold the right text | Rarity.Common === "common" && Rarity.Rare === "rare" && Rarity.Epic === "epic"
typeok | describeLoot accepts a Rarity member | describeLoot("Shield", Rarity.Rare);
typeerror | describeLoot rejects plain strings | describeLoot("Shield", "rare");
