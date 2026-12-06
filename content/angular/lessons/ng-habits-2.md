---
title: Step 2: Adding Habits
kind: theory_practice
xp: 15
---
=== theory
Now let's let the user add new habits!

When updating an array stored in a signal, create a **new array** inside `.update(...)` so Angular always sees the change:

```ts
this.habits.update((list) => [
  ...list,
  { id: this.nextId++, title, done: false },
]);
```

Using a form with `(submit)="addHabit($event, habitInput)"` handles both clicking the button and pressing `Enter`.
=== task
Add habit creation to `AppComponent`:
1. Add a `<form (submit)="addHabit($event, habitInput)">` containing `<input #habitInput type="text" placeholder="New habit" />` and `<button type="submit">Add</button>`.
2. Implement `addHabit(event: Event, input: HTMLInputElement)`:
   - Call `event.preventDefault()`.
   - Trim `input.value`; if empty, return early.
   - Update `habits` with `{ id: this.nextId++, title, done: false }` and clear `input.value = ""`.
=== hint
Use `this.habits.update((list) => [...list, { id: this.nextId++, title, done: false }])` and reset `input.value = ""`.
=== starter
import { Component, signal } from "@angular/core";

@Component({
  selector: "app-root",
  standalone: true,
  template: `
    <h1>Daily Habits</h1>
    <form>
      <input #habitInput type="text" placeholder="New habit" />
      <button type="submit">Add</button>
    </form>
    <ul class="habits">
      @for (habit of habits(); track habit.id) {
        <li><span class="title">{{ habit.title }}</span></li>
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
        <li><span class="title">{{ habit.title }}</span></li>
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
=== tests
expr | Submitting adds a new habit and clears the input | (await $type("input", "  Meditate "), await $submit("form"), $$("ul.habits li").length === 4 && $text("li:last-child .title") === "Meditate" && $("input").value === "")
expr | Blank submissions are ignored | (await $type("input", "   "), await $submit("form"), $$("ul.habits li").length === 3)
