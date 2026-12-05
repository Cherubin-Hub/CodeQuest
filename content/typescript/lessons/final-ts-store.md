---
title: Final: Recipe Store
kind: mastery
xp: 40
gems: 10
---
=== theory
Last challenge! Apps keep collections of things everywhere: recipes, songs, players, orders. Instead of writing a new class for each, build one **generic** store that works for any type with a string `id`. It combines a class with a private field, a generic constraint, and utility types for safe updates.
=== task
Write `class Store<T extends { id: string }>` with:

- a private field `items` of type `T[]`, starting empty.
- `add(item: T): boolean`: if an item with the same `id` is already stored, return `false` and add nothing; otherwise add it and return `true`.
- `get(id: string): T | undefined`.
- `update(id: string, changes: Partial<Omit<T, "id">>): boolean`: copy the changes onto the stored item and return `true`, or return `false` if there's no such item.
- `list(): T[]`: returns a **copy** of the items array.

Don't change the program at the bottom. It should print:
`false`
`Lentil Soup`
`Pancakes (15 min), Lentil Soup (45 min)`
=== hint
`this.items.find((item) => item.id === id)` works because the constraint guarantees every `T` has an `id`. Use `Object.assign(item, changes)` for updates and `[...this.items]` for the copy.
=== starter
interface Recipe {
  id: string;
  title: string;
  minutes: number;
  vegan: boolean;
}

// Write the Store class here

const book = new Store<Recipe>();
book.add({ id: "r1", title: "Pancakes", minutes: 20, vegan: false });
book.add({ id: "r2", title: "Lentil Soup", minutes: 45, vegan: true });
console.log(book.add({ id: "r1", title: "Copycat Pancakes", minutes: 5, vegan: true }));

book.update("r1", { minutes: 15 });

const soup = book.get("r2");
console.log(soup ? soup.title : "missing");
console.log(book.list().map((r) => `${r.title} (${r.minutes} min)`).join(", "));
=== solution
interface Recipe {
  id: string;
  title: string;
  minutes: number;
  vegan: boolean;
}

class Store<T extends { id: string }> {
  private items: T[] = [];

  add(item: T): boolean {
    if (this.get(item.id) !== undefined) {
      return false;
    }
    this.items.push(item);
    return true;
  }

  get(id: string): T | undefined {
    return this.items.find((item) => item.id === id);
  }

  update(id: string, changes: Partial<Omit<T, "id">>): boolean {
    const item = this.get(id);
    if (item === undefined) {
      return false;
    }
    Object.assign(item, changes);
    return true;
  }

  list(): T[] {
    return [...this.items];
  }
}

const book = new Store<Recipe>();
book.add({ id: "r1", title: "Pancakes", minutes: 20, vegan: false });
book.add({ id: "r2", title: "Lentil Soup", minutes: 45, vegan: true });
console.log(book.add({ id: "r1", title: "Copycat Pancakes", minutes: 5, vegan: true }));

book.update("r1", { minutes: 15 });

const soup = book.get("r2");
console.log(soup ? soup.title : "missing");
console.log(book.list().map((r) => `${r.title} (${r.minutes} min)`).join(", "));
=== tests
output | Rejects the duplicate and lists the recipes | false\nLentil Soup\nPancakes (15 min), Lentil Soup (45 min)
typeerror | Items must have a string id | new Store<{ id: number }>();
typeerror | Updates must match the item's types | book.update("r2", { minutes: "slow" });
typeerror | items is private | book.items = [];
expr | Works for any item type | (() => { const s = new Store(); s.add({ id: "a", n: 1 }); s.update("a", { n: 2 }); s.list().pop(); return s.get("a").n === 2 && s.get("zz") === undefined && s.update("zz", { n: 3 }) === false && s.list().length === 1; })()
