---
title: Step 4: Updates and Filters
kind: theory_practice
xp: 15
---
=== theory
Quest givers sometimes raise a reward or reword a title. An update should allow changing *some* fields, but never the `id` (that's the quest's identity) or the `status` (only `complete` may do that). Combine two utility types to say exactly that:

```ts
type QuestChanges = Partial<Pick<Quest, "title" | "reward">>;
// { title?: string; reward?: number }
```

`Pick` keeps just the editable fields, and `Partial` makes each of them optional. Passing `{ id: 99 }` is now a type error.
=== task
- Add a method `update(id: number, changes: Partial<Pick<Quest, "title" | "reward">>): boolean`. If the quest exists, copy the changes onto it and return `true`; otherwise return `false`.
- Add a method `list(status: QuestStatus): Quest[]` that returns the quests with that status.
- At the end of the program:
  - add quest `{ id: 3, title: "Map the caves", reward: 80 }`
  - update quest `2` to a reward of `35`
  - print the open quests as `Open: <title> (<reward> gold), <title> (<reward> gold)` (joined with `", "`)

The program should print:
`Quests on the board: 2`
`Completed quest 1: true`
`Completed quest 9: false`
`Found: Deliver the bread`
`Not found`
`Open: Deliver the bread (35 gold), Map the caves (80 gold)`
=== hint
`Object.assign(quest, changes);` copies the changed fields onto the quest. For the last line, `map` each open quest to a string and `join(", ")`.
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

  // Step 4: add update(id, changes) and list(status)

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
// Step 4: add quest 3, raise quest 2's reward, print the open quests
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
=== tests
output | Prints the open quests | Quests on the board: 2\nCompleted quest 1: true\nCompleted quest 9: false\nFound: Deliver the bread\nNot found\nOpen: Deliver the bread (35 gold), Map the caves (80 gold)
typeok | The title can be updated | board.update(1, { title: "Rescue two cats" });
typeerror | The id can't be updated | board.update(2, { id: 99 });
typeerror | The status can't be updated | board.update(2, { status: "done" });
typeerror | list() only takes a real status | board.list("lost");
