---
title: Step 2: Completing Quests
kind: theory_practice
xp: 15
---
=== theory
A quest is either still **open** or already **done**. A literal union describes that perfectly, and the compiler will reject typos like `"dun"`.

New quests always start open, so whoever adds one shouldn't have to pass a status at all. `Omit` builds that "quest without a status" type for you:

```ts
add(quest: Omit<Quest, "status">): void {
  this.quests.push({ ...quest, status: "open" });
}
```
=== task
- Add `type QuestStatus = "open" | "done";` and a `status: QuestStatus` field to `Quest`.
- Change `add` to take `Omit<Quest, "status">` and store the quest with `status: "open"`.
- Add a method `complete(id: number): boolean`. If a quest with that id exists and is open, mark it `"done"` and return `true`. Otherwise (missing, or already done) return `false`.
- At the end of the program, add these two lines:
  `` console.log(`Completed quest 1: ${board.complete(1)}`); ``
  `` console.log(`Completed quest 9: ${board.complete(9)}`); ``

The program should print:
`Quests on the board: 2`
`Completed quest 1: true`
`Completed quest 9: false`
=== hint
Use `this.quests.find((q) => q.id === id)`. It returns `Quest | undefined`, so check for `undefined` before changing `status`.
=== starter
// Step 2: add a QuestStatus type and a status field
interface Quest {
  id: number;
  title: string;
  reward: number;
}

class QuestBoard {
  private quests: Quest[] = [];

  add(quest: Quest): void {
    this.quests.push(quest);
  }

  // Step 2: add complete(id)

  count(): number {
    return this.quests.length;
  }
}

const board = new QuestBoard();
board.add({ id: 1, title: "Rescue the cat", reward: 50 });
board.add({ id: 2, title: "Deliver the bread", reward: 20 });
console.log(`Quests on the board: ${board.count()}`);
// Step 2: complete quests 1 and 9
=== solution
type QuestStatus = "open" | "done";

interface Quest {
  id: number;
  title: string;
  reward: number;
  status: QuestStatus;
}

class QuestBoard {
  private quests: Quest[] = [];

  add(quest: Omit<Quest, "status">): void {
    this.quests.push({ ...quest, status: "open" });
  }

  complete(id: number): boolean {
    const quest = this.quests.find((q) => q.id === id);
    if (quest === undefined || quest.status === "done") {
      return false;
    }
    quest.status = "done";
    return true;
  }

  count(): number {
    return this.quests.length;
  }
}

const board = new QuestBoard();
board.add({ id: 1, title: "Rescue the cat", reward: 50 });
board.add({ id: 2, title: "Deliver the bread", reward: 20 });
console.log(`Quests on the board: ${board.count()}`);
console.log(`Completed quest 1: ${board.complete(1)}`);
console.log(`Completed quest 9: ${board.complete(9)}`);
=== tests
output | Completes quest 1 but not quest 9 | Quests on the board: 2\nCompleted quest 1: true\nCompleted quest 9: false
typeok | A quest can be done | const q: Quest = { id: 5, title: "Find the key", reward: 10, status: "done" };
typeerror | Only "open" or "done" are allowed | const q: Quest = { id: 5, title: "Find the key", reward: 10, status: "lost" };
expr | A quest can't be completed twice | (() => { const b = new QuestBoard(); b.add({ id: 7, title: "Test", reward: 1 }); return b.complete(7) === true && b.complete(7) === false; })()
