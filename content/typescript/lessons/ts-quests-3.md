---
title: Step 3: A Generic Finder
kind: theory_practice
xp: 15
---
=== theory
Finding something by its `id` is a job you'll do again and again: quests today, adventurers and shop items tomorrow. Instead of writing the same `find` for each type, write it once as a **generic** function. The constraint `T extends { id: number }` says "any type, as long as it has a numeric `id`", and the return type keeps the exact type you passed in:

```ts
const heroes = [{ id: 4, name: "Bram" }];
const hero = findById(heroes, 4); // { id: number; name: string } | undefined
```
=== task
- Above the class, write `function findById<T extends { id: number }>(items: T[], id: number): T | undefined` that returns the first item with that `id`.
- Use `findById` inside `complete` instead of `this.quests.find(...)`.
- Add a method `get(id: number): Quest | undefined` that returns `findById(this.quests, id)`.
- At the end of the program, look up quest `2` and quest `42` with `board.get`. For each one, print `Found: <title>` if it exists, or `Not found` if it doesn't.

The program should print:
`Quests on the board: 2`
`Completed quest 1: true`
`Completed quest 9: false`
`Found: Deliver the bread`
`Not found`
=== hint
`get` returns `Quest | undefined`, so check it first: ``console.log(bread ? `Found: ${bread.title}` : "Not found");``
=== starter
type QuestStatus = "open" | "done";

interface Quest {
  id: number;
  title: string;
  reward: number;
  status: QuestStatus;
}

// Step 3: write findById here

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

  // Step 3: add get(id)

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
// Step 3: look up quests 2 and 42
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
=== tests
output | Finds quest 2 but not quest 42 | Quests on the board: 2\nCompleted quest 1: true\nCompleted quest 9: false\nFound: Deliver the bread\nNot found
code | findById is generic with an id constraint | /function\s+findById\s*<\s*T\s+extends\s*\{\s*id\s*:\s*number\s*;?\s*\}\s*>/
typeok | findById keeps the item's own type | const tag: string | undefined = findById([{ id: 1, tag: "red" }], 1)?.tag;
typeerror | Items without an id are rejected | findById([{ name: "no id here" }], 1);
expr | get() returns the right quest | board.get(1).title === "Rescue the cat" && board.get(42) === undefined
