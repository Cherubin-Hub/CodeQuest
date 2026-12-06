---
title: Step 4: Progress Summary with computed()
kind: theory_practice
xp: 20
---
=== theory
Let's finish our **Daily Habit Tracker** with a live progress summary powered by `computed()`!

Because `completedCount` and `allDone` derive directly from `habits()`, every add, toggle, or delete keeps the banner 100% accurate with zero extra bookkeeping.
=== task
Finish `AppComponent`:
1. Import `computed` from `"@angular/core"`.
2. Add `completedCount = computed(() => this.habits().filter((h) => h.done).length)`.
3. Add `allDone = computed(() => this.habits().length > 0 && this.completedCount() === this.habits().length)`.
4. Render `<p class="stats">{{ completedCount() }} of {{ habits().length }} completed</p>`.
5. Using `@if (allDone())`, render `<p class="celebrate">All habits complete!</p>` when every habit is done.
=== hint
Put `<p class="stats">{{ completedCount() }} of {{ habits().length }} completed</p>` above the list and `@if (allDone()) { <p class="celebrate">All habits complete!</p> }`.
=== starter
import { Component, signal } from "@angular/core";

@Component({
  selector: "app-root",
  standalone: true,
  template: `
    <h1>Daily Habits</h1>
    <!-- Add stats and celebration banner here -->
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
=== solution
import { Component, signal, computed } from "@angular/core";

@Component({
  selector: "app-root",
  standalone: true,
  template: `
    <h1>Daily Habits</h1>
    <p class="stats">{{ completedCount() }} of {{ habits().length }} completed</p>
    @if (allDone()) {
      <p class="celebrate">All habits complete!</p>
    }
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

  completedCount = computed(() => this.habits().filter((h) => h.done).length);
  allDone = computed(() => this.habits().length > 0 && this.completedCount() === this.habits().length);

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
code | Uses computed() for stats | /computed\s*\(/
expr | Starts at 1 of 3 completed without celebrate banner | $text(".stats") === "1 of 3 completed" && $(".celebrate") === null
expr | Completing all habits shows 3 of 3 completed and celebrate banner | (await $click("li:nth-child(2) .toggle"), await $click("li:nth-child(3) .toggle"), $text(".stats") === "3 of 3 completed" && $text(".celebrate") === "All habits complete!")
