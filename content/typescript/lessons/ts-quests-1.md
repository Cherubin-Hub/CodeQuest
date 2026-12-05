---
title: Step 1: The Board
kind: theory_practice
xp: 15
---
=== theory
The village tavern needs a **quest board**: adventurers pin up jobs, others take them on and collect the reward. Over the next five steps you'll build it with everything you've learned.

It starts with two pieces: a `Quest` interface that describes one job, and a `QuestBoard` class that keeps the quests in a **private** array. Nobody outside the board should be able to swap or wipe the list; they have to go through its methods.

```ts
class Shelf {
  private books: string[] = [];
}
```
=== task
- Fill in the `Quest` interface with `id: number`, `title: string` and `reward: number`.
- Give `QuestBoard` a private field `quests` of type `Quest[]` that starts as an empty array.

The program should print `Quests on the board: 2`.
=== hint
Inside the class: `private quests: Quest[] = [];`.
=== starter
// Step 1: describe a quest and build the board
interface Quest {
  // id, title, reward
}

class QuestBoard {
  // a private array of quests

  add(quest: Quest): void {
    this.quests.push(quest);
  }

  count(): number {
    return this.quests.length;
  }
}

const board = new QuestBoard();
board.add({ id: 1, title: "Rescue the cat", reward: 50 });
board.add({ id: 2, title: "Deliver the bread", reward: 20 });
console.log(`Quests on the board: ${board.count()}`);
=== solution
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

  count(): number {
    return this.quests.length;
  }
}

const board = new QuestBoard();
board.add({ id: 1, title: "Rescue the cat", reward: 50 });
board.add({ id: 2, title: "Deliver the bread", reward: 20 });
console.log(`Quests on the board: ${board.count()}`);
=== tests
output | Counts the quests | Quests on the board: 2
code | quests is a private Quest[] field | /private\s+(readonly\s+)?quests\s*:\s*Quest\[\]/
typeerror | A quest needs a reward | board.add({ id: 3, title: "Slay the slime" });
typeerror | The reward must be a number | board.add({ id: 3, title: "Slay the slime", reward: "lots" });
typeerror | The list can't be replaced from outside | board.quests = [];
