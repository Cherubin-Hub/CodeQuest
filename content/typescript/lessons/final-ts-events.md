---
title: Final: Match Replay
kind: mastery
xp: 40
gems: 10
---
=== theory
An arena game records every moment of a match as an event: points scored, power-ups grabbed, players knocked out. Each kind of event carries different data, which makes it a perfect discriminated union. Your job: turn the event log into a play-by-play and a final summary, with an exhaustive switch that would complain if a new kind of event ever appeared.
=== task
Write:

- `type GameEvent`, a union of three object types, each with a `kind` field:
  - `{ kind: "score"; player: string; points: number }`
  - `{ kind: "powerup"; player: string; item: string }`
  - `{ kind: "ko"; player: string; by: string }`
- `function describe(event: GameEvent): string` using a `switch` on `event.kind`:
  - score: `<player> scored <points>`
  - powerup: `<player> grabbed <item>`
  - ko: `<player> was knocked out by <by>`
  - `default`: assign `event` to a variable of type `never` (exhaustive check) and return it.
- `interface MatchSummary` with `totalPoints: number`, `powerups: number` and `knockouts: number`.
- `function summarize(events: GameEvent[]): MatchSummary` that adds up all points and counts the power-ups and knockouts.

Don't change the program at the bottom. It should print:
`Rin scored 100`
`Max grabbed Rocket Boots`
`Max scored 150`
`Rin was knocked out by Max`
`Points: 250 | Power-ups: 1 | Knockouts: 1`
=== hint
For the default branch: `const unhandled: never = event; return unhandled;`. In `summarize`, a `switch` or `if` on `event.kind` narrows the event so you can read `event.points`.
=== starter
// Write GameEvent, describe, MatchSummary and summarize here

const log: GameEvent[] = [
  { kind: "score", player: "Rin", points: 100 },
  { kind: "powerup", player: "Max", item: "Rocket Boots" },
  { kind: "score", player: "Max", points: 150 },
  { kind: "ko", player: "Rin", by: "Max" },
];

for (const event of log) {
  console.log(describe(event));
}

const result = summarize(log);
console.log(`Points: ${result.totalPoints} | Power-ups: ${result.powerups} | Knockouts: ${result.knockouts}`);
=== solution
type GameEvent =
  | { kind: "score"; player: string; points: number }
  | { kind: "powerup"; player: string; item: string }
  | { kind: "ko"; player: string; by: string };

function describe(event: GameEvent): string {
  switch (event.kind) {
    case "score":
      return `${event.player} scored ${event.points}`;
    case "powerup":
      return `${event.player} grabbed ${event.item}`;
    case "ko":
      return `${event.player} was knocked out by ${event.by}`;
    default: {
      const unhandled: never = event;
      return unhandled;
    }
  }
}

interface MatchSummary {
  totalPoints: number;
  powerups: number;
  knockouts: number;
}

function summarize(events: GameEvent[]): MatchSummary {
  const summary: MatchSummary = { totalPoints: 0, powerups: 0, knockouts: 0 };
  for (const event of events) {
    if (event.kind === "score") {
      summary.totalPoints += event.points;
    } else if (event.kind === "powerup") {
      summary.powerups += 1;
    } else {
      summary.knockouts += 1;
    }
  }
  return summary;
}

const log: GameEvent[] = [
  { kind: "score", player: "Rin", points: 100 },
  { kind: "powerup", player: "Max", item: "Rocket Boots" },
  { kind: "score", player: "Max", points: 150 },
  { kind: "ko", player: "Rin", by: "Max" },
];

for (const event of log) {
  console.log(describe(event));
}

const result = summarize(log);
console.log(`Points: ${result.totalPoints} | Power-ups: ${result.powerups} | Knockouts: ${result.knockouts}`);
=== tests
output | Prints the replay and the summary | Rin scored 100\nMax grabbed Rocket Boots\nMax scored 150\nRin was knocked out by Max\nPoints: 250 | Power-ups: 1 | Knockouts: 1
code | Has an exhaustive never check | /:\s*never\s*=\s*event\b/
typeerror | Unknown event kinds are rejected | describe({ kind: "warp", player: "Rin" });
typeerror | A score event needs points, not an item | describe({ kind: "score", player: "Rin", item: "Shield" });
expr | summarize counts any log | (() => { const s = summarize([{ kind: "ko", player: "a", by: "b" }, { kind: "ko", player: "b", by: "a" }, { kind: "score", player: "a", points: 7 }]); return s.knockouts === 2 && s.totalPoints === 7 && s.powerups === 0; })()
