---
title: The satisfies Operator
kind: theory_practice
---
=== theory
An annotation **replaces** a value's type with the one you wrote. That's usually what you want, but sometimes it throws away useful detail:

```ts
type Volume = number | "mute";

const mixer: Record<string, Volume> = { music: 70, voice: "mute" };
mixer.music + 5; // ✗ mixer.music is number | "mute" now
```

`satisfies` checks the value against a type **without** replacing it. You still get an error if the shape is wrong, but TypeScript remembers what each property actually holds:

```ts
const mixer = { music: 70, voice: "mute" } satisfies Record<string, Volume>;
mixer.music + 5;  // fine: music is a number
mixer.voice;      // "mute"
const broken = { music: "loud" } satisfies Record<string, Volume>; // ✗ "loud" isn't a Volume
```

Think of it as "check, but keep the details". It's handy for config objects and lookup tables.
=== task
`skills` is annotated, so `skills.sword` is `Level` (maybe `"max"`) and the `+ 1` fails. Change the annotation to `satisfies Record<SkillName, Level>` so the object is still checked, but `sword` stays a `number`.

The program should print:
`Sword next level: 8`
`Bow: max`
=== hint
Remove `: Record<SkillName, Level>` after `skills` and write `satisfies Record<SkillName, Level>` after the closing `}` (before the `;`).
=== starter
type SkillName = "sword" | "bow" | "magic";
type Level = number | "max";

const skills: Record<SkillName, Level> = { sword: 7, bow: "max", magic: 3 };

console.log(`Sword next level: ${skills.sword + 1}`);
console.log(`Bow: ${skills.bow}`);
=== solution
type SkillName = "sword" | "bow" | "magic";
type Level = number | "max";

const skills = { sword: 7, bow: "max", magic: 3 } satisfies Record<SkillName, Level>;

console.log(`Sword next level: ${skills.sword + 1}`);
console.log(`Bow: ${skills.bow}`);
=== tests
output | Prints both skills | Sword next level: 8\nBow: max
code | Uses satisfies with Record<SkillName, Level> | /satisfies\s+Record<\s*SkillName\s*,\s*Level\s*>/
typeok | sword stays a number | const next: number = skills.sword * 2;
typeok | skills still fits the Record type | const check: Record<SkillName, Level> = skills;
typeerror | Unknown skills are still caught | console.log(skills.archery);
