---
title: Discriminated Unions
kind: theory_practice
---
=== theory
When a union's members are objects, give each one a shared property with a **different literal value**, usually called `kind`. That tag tells you (and TypeScript) exactly which member you have:

```ts
interface Bus { kind: "bus"; route: number }
interface Ferry { kind: "ferry"; dock: string }
type Ride = Bus | Ferry;

function boarding(ride: Ride): string {
  switch (ride.kind) {
    case "bus":
      return `Bus ${ride.route}`;  // ride is a Bus here
    case "ferry":
      return `Dock ${ride.dock}`;  // ride is a Ferry here
  }
}
```

This pattern is called a **discriminated union**. Inside each `case`, TypeScript narrows to the matching member, so you can use its own properties. Mixing them up is caught: `{ kind: "bus", dock: "A" }` is an error, because buses don't have docks.

It's one of the most useful patterns in TypeScript for anything that comes in several flavours: events, messages, shapes of data.
=== task
The spell book doesn't type-check yet. Add a `kind` property to each interface: `kind: "fireball"` for `Fireball`, `kind: "heal"` for `Heal` and `kind: "shield"` for `Shield`.

Then complete `castSpell` with a `switch (spell.kind)` that returns:

- fireball: `Fireball hits for <damage> damage`
- heal: `Heal restores <amount> HP`
- shield: `Shield lasts <turns> turns`

The program should print:

`Fireball hits for 30 damage`
`Heal restores 20 HP`
`Shield lasts 2 turns`
=== hint
`interface Fireball { kind: "fireball"; damage: number; }`, then `case "fireball": return ...;` inside the switch.
=== starter
// Add a kind property to each interface
interface Fireball {
  damage: number;
}

interface Heal {
  amount: number;
}

interface Shield {
  turns: number;
}

type Spell = Fireball | Heal | Shield;

function castSpell(spell: Spell): string {
  // switch on spell.kind
  return "";
}

const spellbook: Spell[] = [
  { kind: "fireball", damage: 30 },
  { kind: "heal", amount: 20 },
  { kind: "shield", turns: 2 },
];

for (const spell of spellbook) {
  console.log(castSpell(spell));
}
=== solution
interface Fireball {
  kind: "fireball";
  damage: number;
}

interface Heal {
  kind: "heal";
  amount: number;
}

interface Shield {
  kind: "shield";
  turns: number;
}

type Spell = Fireball | Heal | Shield;

function castSpell(spell: Spell): string {
  switch (spell.kind) {
    case "fireball":
      return `Fireball hits for ${spell.damage} damage`;
    case "heal":
      return `Heal restores ${spell.amount} HP`;
    case "shield":
      return `Shield lasts ${spell.turns} turns`;
  }
}

const spellbook: Spell[] = [
  { kind: "fireball", damage: 30 },
  { kind: "heal", amount: 20 },
  { kind: "shield", turns: 2 },
];

for (const spell of spellbook) {
  console.log(castSpell(spell));
}
=== tests
output | Casts all three spells | Fireball hits for 30 damage\nHeal restores 20 HP\nShield lasts 2 turns
code | Switches on spell.kind | /switch\s*\(\s*spell\.kind\s*\)/
expr | Fireball uses its damage | castSpell({ kind: "fireball", damage: 7 }) === "Fireball hits for 7 damage"
typeok | A shield spell is valid | castSpell({ kind: "shield", turns: 1 });
typeerror | A heal spell can't have damage | castSpell({ kind: "heal", damage: 5 });
