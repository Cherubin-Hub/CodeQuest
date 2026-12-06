---
title: Step 3: Toggling and Deleting
kind: theory_practice
xp: 15
---
=== theory
Let's make each habit interactive:
- **Toggle** `done` with `list.map((h) => h.id === id ? { ...h, done: !h.done } : h)`
- **Delete** an item with `list.filter((h) => h.id !== id)`
- Add `[class.done]="habit.done"` on the `<li>` so completed habits look distinct, and include an `@empty` fallback when all habits are removed!
=== task
Update `AppComponent`:
1. Add `toggle(id: number)` and `remove(id: number)` methods using `this.habits.update(...)`.
2. On each `<li>`, bind `[class.done]="habit.done"`.
3. Inside each `<li>`, add `<button class="toggle" (click)="toggle(habit.id)">{{ habit.done ? "Undo" : "Done" }}</button>` and `<button class="remove" (click)="remove(habit.id)">Delete</button>`.
4. Add `@empty { <li class="empty">No habits yet.</li> }`.
=== hint
Keep `<span class="title">{{ habit.title }}</span>` and add the two buttons right beside it inside `<li>`.
=== starter
import { Component, signal } from "@angular/core";

@Component({
  selector: "app-root",
  standalone: true,
  template: `
    <h1>Daily Habits</h1>
    <form (submit)="addHabit($event, habitInput)">
      <input #habitInput type="text" placeholder="New habit" />
      <button type="submit">Add</button>
    </form>
    <ul class="habits">
      @for (habit of habits(); track habit.id) {
        <li>
          <span class="title">{{ habit.title }}</span>
        </li>
      }
    </ul>
  `,
})
export class AppComponent {
  private nextId = 4;
  habits = signal([
    { id: 1, title: "Drink water", done: true },
    { id: 2, title: "Read 15 pages", done: false },
    { id: 3, title: "Stretch", done: false },
  ]);

  addHabit(event: Event, input: HTMLInputElement) {
    event.preventDefault();
    const title = input.value.trim();
    if (!title) return;
    this.habits.update((list) => [...list, { id: this.nextId++, title, done: false }]);
    input.value = "";
  }
}
=== solution
import { Component, signal } from "@angular/core";

@Component({
  selector: "app-root",
  standalone: true,
  template: `
    <h1>Daily Habits</h1>
    <form (submit)="addHabit($event, habitInput)">
      <input #habitInput type="text" placeholder="New habit" />
      <button type="submit">Add</button>
    </form>
    <ul class="habits">
      @for (habit of habits(); track habit.id) {
        <li [class.done]="habit.done">
          <span class="title">{{ habit.title }}</span>
          <button class="toggle" (click)="toggle(habit.id)">{{ habit.done ? "Undo" : "Done" }}</button>
          <button class="remove" (click)="remove(habit.id)">Delete</button>
        </li>
      } @empty {
        <li class="empty">No habits yet.</li>
      }
    </ul>
  `,
})
export class AppComponent {
  private nextId = 4;
  habits = signal([
    { id: 1, title: "Drink water", done: true },
    { id: 2, title: "Read 15 pages", done: false },
    { id: 3, title: "Stretch", done: false },
  ]);

  addHabit(event: Event, input: HTMLInputElement) {
    event.preventDefault();
    const title = input.value.trim();
    if (!title) return;
    this.habits.update((list) => [...list, { id: this.nextId++, title, done: false }]);
    input.value = "";
  }

  toggle(id: number) {
    this.habits.update((list) => list.map((h) => (h.id === id ? { ...h, done: !h.done } : h)));
  }

  remove(id: number) {
    this.habits.update((list) => list.filter((h) => h.id !== id));
  }
}
=== tests
expr | First item starts with class done and Undo button | $("li:first-child")?.classList.contains("done") === true && $text("li:first-child .toggle") === "Undo"
expr | Clicking Done marks the second habit done | (await $click("li:nth-child(2) .toggle"), $("li:nth-child(2)")?.classList.contains("done") === true && $text("li:nth-child(2) .toggle") === "Undo")
expr | Deleting all habits shows @empty message | (await $click(".remove"), await $click(".remove"), await $click(".remove"), $text("li.empty") === "No habits yet.")
