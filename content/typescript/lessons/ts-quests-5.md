---
title: Step 5: The Summary
kind: theory_practice
xp: 15
---
=== theory
Last step: the tavern keeper wants a one-line summary of the board. Counting quests per status is a perfect job for `Record`. Because the keys are `QuestStatus`, TypeScript insists you start a count for **every** status, and `counts[quest.status]` is always a valid key:

```ts
const counts: Record<QuestStatus, number> = { open: 0, done: 0 };
counts[quest.status] += 1;
```

If you ever add a third status like `"failed"`, this line turns red until you add it, which is exactly the reminder you want.
=== task
- Add a method `summary(): string` to `QuestBoard`. Inside, count the quests per status in a `Record<QuestStatus, number>`, and add up the rewards of the **open** quests.
- It returns `<open> open, <done> done, <gold> gold up for grabs`.
- At the end of the program, print `board.summary()`.

The program should print everything from Step 4, then:
`2 open, 1 done, 115 gold up for grabs`
=== hint
Loop over `this.quests`, do `counts[quest.status] += 1;`, and only add `quest.reward` when `quest.status === "open"`.
=== starter
type QuestStatus = "open" | "done";

interface Quest {
  id: number;
  title: string;
  reward: number;
  status: QuestStatus;
}

function findById<T extends { id: number }>(items: T[], id: number): T | undefined {
  return items.find((item) => item.id === id);
}

class QuestBoard {
  private quests: Quest[] = [];

  add(quest: Omit<Quest, "status">): void {
    this.quests.push({ ...quest, status: "open" });
  }

  complete(id: number): boolean {
    const quest = findById(this.quests, id);
    if (quest === undefined || quest.status === "done") {
      return false;
    }
    quest.status = "done";
    return true;
  }

  get(id: number): Quest | undefined {
    return findById(this.quests, id);
  }

  update(id: number, changes: Partial<Pick<Quest, "title" | "reward">>): boolean {
    const quest = findById(this.quests, id);
    if (quest === undefined) {
      return false;
    }
    Object.assign(quest, changes);
    return true;
  }

  list(status: QuestStatus): Quest[] {
    return this.quests.filter((q) => q.status === status);
  }

  // Step 5: add summary()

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

const bread = board.get(2);
console.log(bread ? `Found: ${bread.title}` : "Not found");
const dragon = board.get(42);
console.log(dragon ? `Found: ${dragon.title}` : "Not found");

board.add({ id: 3, title: "Map the caves", reward: 80 });
board.update(2, { reward: 35 });
const open = board.list("open").map((q) => `${q.title} (${q.reward} gold)`);
console.log(`Open: ${open.join(", ")}`);
// Step 5: print the summary
=== solution
type QuestStatus = "open" | "done";

interface Quest {
  id: number;
  title: string;
  reward: number;
  status: QuestStatus;
}

function findById<T extends { id: number }>(items: T[], id: number): T | undefined {
  return items.find((item) => item.id === id);
}

class QuestBoard {
  private quests: Quest[] = [];

  add(quest: Omit<Quest, "status">): void {
    this.quests.push({ ...quest, status: "open" });
  }

  complete(id: number): boolean {
    const quest = findById(this.quests, id);
    if (quest === undefined || quest.status === "done") {
      return false;
    }
    quest.status = "done";
    return true;
  }

  get(id: number): Quest | undefined {
    return findById(this.quests, id);
  }

  update(id: number, changes: Partial<Pick<Quest, "title" | "reward">>): boolean {
    const quest = findById(this.quests, id);
    if (quest === undefined) {
      return false;
    }
    Object.assign(quest, changes);
    return true;
  }

  list(status: QuestStatus): Quest[] {
    return this.quests.filter((q) => q.status === status);
  }

  summary(): string {
    const counts: Record<QuestStatus, number> = { open: 0, done: 0 };
    let gold = 0;
    for (const quest of this.quests) {
      counts[quest.status] += 1;
      if (quest.status === "open") {
        gold += quest.reward;
      }
    }
    return `${counts.open} open, ${counts.done} done, ${gold} gold up for grabs`;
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

const bread = board.get(2);
console.log(bread ? `Found: ${bread.title}` : "Not found");
const dragon = board.get(42);
console.log(dragon ? `Found: ${dragon.title}` : "Not found");

board.add({ id: 3, title: "Map the caves", reward: 80 });
board.update(2, { reward: 35 });
const open = board.list("open").map((q) => `${q.title} (${q.reward} gold)`);
console.log(`Open: ${open.join(", ")}`);
console.log(board.summary());
=== tests
output | Prints the summary last | Quests on the board: 2\nCompleted quest 1: true\nCompleted quest 9: false\nFound: Deliver the bread\nNot found\nOpen: Deliver the bread (35 gold), Map the caves (80 gold)\n2 open, 1 done, 115 gold up for grabs
code | Counts with a Record keyed by QuestStatus | /Record<\s*QuestStatus\s*,\s*number\s*>/
typeok | summary() returns a string | const line: string = board.summary();
expr | summary() works on any board | (() => { const b = new QuestBoard(); b.add({ id: 1, title: "a", reward: 10 }); b.add({ id: 2, title: "b", reward: 5 }); b.complete(2); return b.summary() === "1 open, 1 done, 10 gold up for grabs"; })()
nocode | The summary isn't hard-coded | /["'`]2 open/
