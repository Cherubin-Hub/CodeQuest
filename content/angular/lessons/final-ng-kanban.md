---
title: Mini Kanban Board
kind: mastery
xp: 25
gems: 5
---
=== theory
Build a **Mini Kanban Board** splitting work across a shared `BoardService`, a `TaskColumnComponent` with `input()` and `output()`, and `AppComponent`!
=== task
1. In `app/board.service.ts`:
   - Hold `tasks = signal<Task[]>([...])` with starting tasks:
     - `{ id: 1, title: "Design UI", status: "todo" }`
     - `{ id: 2, title: "Wire Signals", status: "doing" }`
     - `{ id: 3, title: "Ship MVP", status: "done" }`
   - Implement `moveNext(id: number)`: advances `"todo"` → `"doing"` → `"done"`.
   - Implement `addTask(title: string)`: appends `{ id: this.nextId++, title, status: "todo" }`.
2. In `app/task-column.component.ts`:
   - Accept `title = input.required<string>()` and `tasks = input.required<Task[]>()`.
   - Declare `advance = output<number>()`.
   - Render `<h2>{{ title() }} ({{ tasks().length }})</h2>` and `<ul>` with `@for (t of tasks(); track t.id)` showing `<span class="t-title">{{ t.title }}</span>` and, when `t.status !== 'done'`, `<button class="move" (click)="advance.emit(t.id)">Next →</button>`, plus `@empty { <li class="empty">Empty</li> }`.
3. In `app/app.component.ts`:
   - Add a form with `#taskInput` to add tasks via `board.addTask(...)`.
   - Render three `<app-task-column>` components for `"To Do"`, `"Doing"`, and `"Done"` using computed lists (`todo`, `doing`, `done`), wired to `(advance)="board.moveNext($event)"`.
=== hint
Use `computed(() => this.board.tasks().filter((t) => t.status === "todo"))` (and same for `"doing"` and `"done"`) in `AppComponent`.
=== starter
==> app/app.component.ts <==
import { Component, inject, computed } from "@angular/core";
import { BoardService } from "./board.service";
import { TaskColumnComponent } from "./task-column.component";

@Component({
  selector: "app-root",
  standalone: true,
  imports: [TaskColumnComponent],
  template: `
    <h1>Kanban Board</h1>
    <form (submit)="onAdd($event, taskInput)">
      <input #taskInput type="text" placeholder="Add task" />
      <button type="submit">Add</button>
    </form>
    <div class="board">
      <!-- Render 3 <app-task-column> components -->
    </div>
  `,
})
export class AppComponent {
  board = inject(BoardService);

  onAdd(event: Event, input: HTMLInputElement) {
    event.preventDefault();
    const title = input.value.trim();
    if (!title) return;
    this.board.addTask(title);
    input.value = "";
  }
}

==> app/board.service.ts <==
import { Injectable, signal } from "@angular/core";

export type TaskStatus = "todo" | "doing" | "done";
export type Task = { id: number; title: string; status: TaskStatus };

@Injectable({ providedIn: "root" })
export class BoardService {
  private nextId = 4;
  tasks = signal<Task[]>([
    { id: 1, title: "Design UI", status: "todo" },
    { id: 2, title: "Wire Signals", status: "doing" },
    { id: 3, title: "Ship MVP", status: "done" },
  ]);

  moveNext(id: number) {}
  addTask(title: string) {}
}

==> app/task-column.component.ts <==
import { Component, input, output } from "@angular/core";
import { Task } from "./board.service";

@Component({
  selector: "app-task-column",
  standalone: true,
  template: `<div class="col"></div>`,
})
export class TaskColumnComponent {
  title = input.required<string>();
  tasks = input.required<Task[]>();
  advance = output<number>();
}
=== solution
==> app/app.component.ts <==
import { Component, inject, computed } from "@angular/core";
import { BoardService } from "./board.service";
import { TaskColumnComponent } from "./task-column.component";

@Component({
  selector: "app-root",
  standalone: true,
  imports: [TaskColumnComponent],
  template: `
    <h1>Kanban Board</h1>
    <form (submit)="onAdd($event, taskInput)">
      <input #taskInput type="text" placeholder="Add task" />
      <button type="submit">Add</button>
    </form>
    <div class="board">
      <app-task-column title="To Do" [tasks]="todo()" (advance)="board.moveNext($event)" />
      <app-task-column title="Doing" [tasks]="doing()" (advance)="board.moveNext($event)" />
      <app-task-column title="Done" [tasks]="done()" (advance)="board.moveNext($event)" />
    </div>
  `,
})
export class AppComponent {
  board = inject(BoardService);
  todo = computed(() => this.board.tasks().filter((t) => t.status === "todo"));
  doing = computed(() => this.board.tasks().filter((t) => t.status === "doing"));
  done = computed(() => this.board.tasks().filter((t) => t.status === "done"));

  onAdd(event: Event, input: HTMLInputElement) {
    event.preventDefault();
    const title = input.value.trim();
    if (!title) return;
    this.board.addTask(title);
    input.value = "";
  }
}

==> app/board.service.ts <==
import { Injectable, signal } from "@angular/core";

export type TaskStatus = "todo" | "doing" | "done";
export type Task = { id: number; title: string; status: TaskStatus };

@Injectable({ providedIn: "root" })
export class BoardService {
  private nextId = 4;
  tasks = signal<Task[]>([
    { id: 1, title: "Design UI", status: "todo" },
    { id: 2, title: "Wire Signals", status: "doing" },
    { id: 3, title: "Ship MVP", status: "done" },
  ]);

  moveNext(id: number) {
    this.tasks.update((list) =>
      list.map((t) => {
        if (t.id !== id) return t;
        const next: TaskStatus = t.status === "todo" ? "doing" : "done";
        return { ...t, status: next };
      }),
    );
  }

  addTask(title: string) {
    this.tasks.update((list) => [...list, { id: this.nextId++, title, status: "todo" }]);
  }
}

==> app/task-column.component.ts <==
import { Component, input, output } from "@angular/core";
import { Task } from "./board.service";

@Component({
  selector: "app-task-column",
  standalone: true,
  template: `
    <section class="col">
      <h2>{{ title() }} ({{ tasks().length }})</h2>
      <ul>
        @for (t of tasks(); track t.id) {
          <li>
            <span class="t-title">{{ t.title }}</span>
            @if (t.status !== "done") {
              <button class="move" (click)="advance.emit(t.id)">Next →</button>
            }
          </li>
        } @empty {
          <li class="empty">Empty</li>
        }
      </ul>
    </section>
  `,
})
export class TaskColumnComponent {
  title = input.required<string>();
  tasks = input.required<Task[]>();
  advance = output<number>();
}
=== tests
expr | Renders 3 columns with 1 task each | $$("app-task-column").length === 3 && $text("app-task-column:first-child h2") === "To Do (1)" && $text("app-task-column:nth-child(2) h2") === "Doing (1)" && $text("app-task-column:last-child h2") === "Done (1)"
expr | Moving Design UI advances it to Doing and leaves To Do empty | (await $click("app-task-column:first-child .move"), $text("app-task-column:first-child .empty") === "Empty" && $text("app-task-column:nth-child(2) h2") === "Doing (2)")
expr | Adding a task puts it into To Do | (await $type("input", "Write docs"), await $submit("form"), $text("app-task-column:first-child h2") === "To Do (2)" && $text("app-task-column:first-child li:last-child .t-title") === "Write docs")
