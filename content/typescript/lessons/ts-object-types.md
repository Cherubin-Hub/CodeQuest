---
title: Object Types
kind: theory_practice
---
=== theory
An **object type** lists each property and its type between braces, separated by semicolons:

```ts
let potion: { name: string; heals: number } = { name: "Red Flask", heals: 25 };
```

TypeScript then checks the **shape** of every object you use there:

```ts
potion = { name: "Blue Flask" };                       // ✗ Property 'heals' is missing
potion = { name: "Blue Flask", heals: "lots" };        // ✗ 'heals' must be a number
potion = { name: "Blue Flask", heals: 10, fizzy: true }; // ✗ 'fizzy' does not exist in type
```

That last one surprises people: an **extra** property in an object literal is an error too, because it's usually a typo or a misunderstanding.

The same syntax works for parameters, so a function can say exactly what kind of object it needs, and every `item.name` or `item.heals` you read inside it is checked too.
=== task
Annotate the `item` parameter of `describeLoot` with the object type `{ name: string; value: number; rare: boolean }`. The function already returns `"<name>: <value> gold"`, with `", rare!"` added for rare items.

The program should print:
```
Moon Blade: 250 gold, rare!
Old Boot: 2 gold
```
=== hint
`function describeLoot(item: { name: string; value: number; rare: boolean }): string`
=== starter
// Give item an object type
function describeLoot(item): string {
  return `${item.name}: ${item.value} gold${item.rare ? ", rare!" : ""}`;
}

console.log(describeLoot({ name: "Moon Blade", value: 250, rare: true }));
console.log(describeLoot({ name: "Old Boot", value: 2, rare: false }));
=== solution
function describeLoot(item: { name: string; value: number; rare: boolean }): string {
  return `${item.name}: ${item.value} gold${item.rare ? ", rare!" : ""}`;
}

console.log(describeLoot({ name: "Moon Blade", value: 250, rare: true }));
console.log(describeLoot({ name: "Old Boot", value: 2, rare: false }));
=== tests
output | Prints both items | Moon Blade: 250 gold, rare!\nOld Boot: 2 gold
typeok | A complete item is accepted | describeLoot({ name: "Gem", value: 5, rare: false });
typeerror | value must be a number | describeLoot({ name: "Gem", value: "lots", rare: true });
typeerror | Missing properties are rejected | describeLoot({ name: "Gem", value: 5 });
typeerror | Extra properties are rejected | describeLoot({ name: "Gem", value: 5, rare: true, cursed: true });
