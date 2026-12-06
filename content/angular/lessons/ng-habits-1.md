---
title: Step 1: Habit List and Signal State
kind: theory_practice
xp: 15
---
=== theory
Welcome to your first Angular project! Over four steps you'll build a **Daily Habit Tracker**:

1. Display a list of habits stored in a `signal`.
2. Add new habits with a form and template reference variable.
3. Toggle completion and delete habits.
4. Show live completion stats with `computed()`.

Let's start with Step 1: storing the starting habits in a signal and rendering them with `@for`.
=== task
In `AppComponent`:
1. Store the three starting habits inside a `habits = signal([...])` signal:
   - `{ id: 1, title: "Drink water", done: true }`
   - `{ id: 2, title: "Read 15 pages", done: false }`
   - `{ id: 3, title: "Stretch", done: false }`
2. Render `<h1>Daily Habits</h1>` and `<ul class="habits">`.
3. Loop over `habits()` with `@for (habit of habits(); track habit.id)` and render `<li><span class="title">{{ habit.title }}</span></li>` for each habit.
=== hint
Call `habits()` inside `@for (habit of habits(); track habit.id)`.
=== starter
import { Component, signal } from "@angular/core";

@Component({
  selector: "app-root",
  standalone: true,
  template: `
    <h1>Daily Habits</h1>
    <ul class="habits">
      <!-- Render habits() with @for -->
    </ul>
  `,
})
export class AppComponent {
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
    <ul class="habits">
      @for (habit of habits(); track habit.id) {
        <li><span class="title">{{ habit.title }}</span></li>
      }
    </ul>
  `,
})
export class AppComponent {
  habits = signal([
    { id: 1, title: "Drink water", done: true },
    { id: 2, title: "Read 15 pages", done: false },
    { id: 3, title: "Stretch", done: false },
  ]);
}
=== tests
expr | Renders Daily Habits heading | $text("h1") === "Daily Habits"
expr | Lists all 3 habits | $$("ul.habits li").length === 3 && $text("li:first-child .title") === "Drink water" && $text("li:last-child .title") === "Stretch"
code | Uses @for with habits() | /@for\s*\(\s*habit\s+of\s+habits\(\)/
