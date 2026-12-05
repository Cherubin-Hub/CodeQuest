---
title: Recap: Enums and Constants
kind: mastery
---
=== theory
- A **numeric enum** names numbered options (`0`, `1`, `2`, ...) and supports reverse lookup: `Stage[1]` gives the name.
- A **string enum** gives each member readable text, and only its members are accepted, not raw strings.
- `as const` freezes an array or object into readonly literals, and `(typeof X)[number]` turns an array into a literal union.

Time to use all three in one mission log.
=== task
Create:
1. A numeric enum `Stage` with `Launch`, `Orbit`, `Landing`.
2. A string enum `Crew` with `Pilot = "pilot"`, `Engineer = "engineer"`, `Medic = "medic"`.
3. `const PLANETS = ["Mars", "Europa", "Titan"] as const;` and a `type Planet` derived from it.
4. `missionLog(planet: Planet, stage: Stage, lead: Crew): string`, returning the planet, the stage number, the stage name in parentheses (from the enum's reverse lookup) and the lead, like `Mars: stage 1 (Orbit) led by pilot`.

The program should print:
`Mars: stage 1 (Orbit) led by pilot`
`Titan: stage 2 (Landing) led by medic`
=== hint
`Stage[stage]` turns `1` back into `"Orbit"`. The planet type is `(typeof PLANETS)[number]`.
=== starter
// Create Stage, Crew, PLANETS, Planet and missionLog here

console.log(missionLog("Mars", Stage.Orbit, Crew.Pilot));
console.log(missionLog("Titan", Stage.Landing, Crew.Medic));
=== solution
enum Stage {
  Launch,
  Orbit,
  Landing,
}

enum Crew {
  Pilot = "pilot",
  Engineer = "engineer",
  Medic = "medic",
}

const PLANETS = ["Mars", "Europa", "Titan"] as const;
type Planet = (typeof PLANETS)[number];

function missionLog(planet: Planet, stage: Stage, lead: Crew): string {
  return `${planet}: stage ${stage} (${Stage[stage]}) led by ${lead}`;
}

console.log(missionLog("Mars", Stage.Orbit, Crew.Pilot));
console.log(missionLog("Titan", Stage.Landing, Crew.Medic));
=== tests
output | Prints both log lines | Mars: stage 1 (Orbit) led by pilot\nTitan: stage 2 (Landing) led by medic
expr | Enums hold the right values | Stage.Launch === 0 && Stage.Landing === 2 && Crew.Engineer === "engineer"
code | PLANETS uses as const | /as\s+const/
typeerror | Unknown planets are rejected | missionLog("Pluto", Stage.Launch, Crew.Engineer);
typeerror | Crew must be an enum member | missionLog("Europa", Stage.Launch, "pilot");
