## A class with a private list
```ts
class QuestBoard {
  private quests: Quest[] = [];

  add(quest: Omit<Quest, "status">): void {
    this.quests.push({ ...quest, status: "open" });
  }
}
```

## Status as a literal union
```ts
type QuestStatus = "open" | "done";
quest.status = "dun"; // ✗ not a QuestStatus
```

## Generic finder
```ts
function findById<T extends { id: number }>(items: T[], id: number): T | undefined {
  return items.find((item) => item.id === id);
}
```
Works for any type with a numeric `id` and returns that same type.

## Safe updates
```ts
update(id: number, changes: Partial<Pick<Quest, "title" | "reward">>): boolean
```
| Call | Result |
|---|---|
| `update(2, { reward: 35 })` | OK |
| `update(2, { id: 99 })` | Error: id isn't editable |
| `update(2, { status: "done" })` | Error: status isn't editable |

## Counting with Record
```ts
const counts: Record<QuestStatus, number> = { open: 0, done: 0 };
counts[quest.status] += 1;
```
