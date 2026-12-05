---
title: Recap: Narrowing in Depth
kind: mastery
---
=== theory
What you've learned in this chapter:

- **Discriminated unions**: each member has a `kind` literal, and `switch (x.kind)` narrows to the right one.
- **Exhaustive checks**: assigning to `never` in `default` flags any case you forgot.
- **Type guards**: `function isX(v): v is X` narrows in `if` and `filter`.
- **`unknown`**: accepts anything, but must be narrowed before use.

Let's wire up an arcade cabinet's event log.
=== task
The event types are ready. Write:

- `describe(event: ArcadeEvent): string` with a `switch (event.kind)` and an exhaustive `never` check in `default`. It returns:
  - coin: `Inserted <amount> coins`
  - score: `<player> scored <points>`
  - tilt: `TILT! Game paused`
- `isScore(event: ArcadeEvent): event is ScoreEvent`, a type guard that is `true` for score events.

The program should print:

`Inserted 2 coins`
`Mika scored 4200`
`TILT! Game paused`
`Jo scored 5100`
`Score events: 2`
=== hint
For the guard, `return event.kind === "score";` is enough.
=== starter
interface CoinEvent {
  kind: "coin";
  amount: number;
}

interface ScoreEvent {
  kind: "score";
  player: string;
  points: number;
}

interface TiltEvent {
  kind: "tilt";
}

type ArcadeEvent = CoinEvent | ScoreEvent | TiltEvent;

// Write describe and isScore here


const log: ArcadeEvent[] = [
  { kind: "coin", amount: 2 },
  { kind: "score", player: "Mika", points: 4200 },
  { kind: "tilt" },
  { kind: "score", player: "Jo", points: 5100 },
];

for (const event of log) {
  console.log(describe(event));
}

const scores: ScoreEvent[] = log.filter(isScore);
console.log(`Score events: ${scores.length}`);
=== solution
interface CoinEvent {
  kind: "coin";
  amount: number;
}

interface ScoreEvent {
  kind: "score";
  player: string;
  points: number;
}

interface TiltEvent {
  kind: "tilt";
}

type ArcadeEvent = CoinEvent | ScoreEvent | TiltEvent;

function describe(event: ArcadeEvent): string {
  switch (event.kind) {
    case "coin":
      return `Inserted ${event.amount} coins`;
    case "score":
      return `${event.player} scored ${event.points}`;
    case "tilt":
      return "TILT! Game paused";
    default: {
      const missing: never = event;
      throw new Error("Unknown event: " + JSON.stringify(missing));
    }
  }
}

function isScore(event: ArcadeEvent): event is ScoreEvent {
  return event.kind === "score";
}

const log: ArcadeEvent[] = [
  { kind: "coin", amount: 2 },
  { kind: "score", player: "Mika", points: 4200 },
  { kind: "tilt" },
  { kind: "score", player: "Jo", points: 5100 },
];

for (const event of log) {
  console.log(describe(event));
}

const scores: ScoreEvent[] = log.filter(isScore);
console.log(`Score events: ${scores.length}`);
=== tests
output | Prints the event log | Inserted 2 coins\nMika scored 4200\nTILT! Game paused\nJo scored 5100\nScore events: 2
code | Has an exhaustive never check | /:\s*never\s*=/
expr | Tilt events are described | describe({ kind: "tilt" }) === "TILT! Game paused"
expr | isScore spots score events | isScore({ kind: "score", player: "A", points: 1 }) && !isScore({ kind: "coin", amount: 1 })
typeerror | A score event needs points | describe({ kind: "score", player: "Ana" });
