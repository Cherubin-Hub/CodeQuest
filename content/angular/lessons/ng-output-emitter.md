---
title: Custom Events with @Output()
kind: theory_practice
---
=== theory
Inputs send data **down** to a child component. To send events **up** to the parent, use **`@Output()`** with `EventEmitter`:

```ts
import { Component, Output, EventEmitter } from "@angular/core";

@Component({
  selector: "app-like-btn",
  standalone: true,
  template: `<button (click)="liked.emit()">Like</button>`,
})
export class LikeBtnComponent {
  @Output() liked = new EventEmitter<void>();
}
```

The parent listens to `(liked)` with the exact same `( )` syntax used for browser events, and receives any emitted payload as `$event`:

```html
<app-like-btn (liked)="onLike()" />
```
=== task
Wire a child delete button to notify its parent:
1. In `app/item-row.component.ts`, accept `@Input() name = ""` and declare `@Output() deleted = new EventEmitter<string>()`.
2. When the child's `<button (click)="deleted.emit(name)">Remove</button>` is clicked, emit `name`.
3. In `app/app.component.ts`, listen to `(deleted)="removeItem($event)"` on `<app-item-row>` and implement `removeItem(name: string)` to filter that item out of `items()`.
=== hint
In `AppComponent`, render `@for (item of items(); track item) { <app-item-row [name]="item" (deleted)="removeItem($event)" /> }`.
=== starter
==> app/app.component.ts <==
import { Component, signal } from "@angular/core";
import { ItemRowComponent } from "./item-row.component";

@Component({
  selector: "app-root",
  standalone: true,
  imports: [ItemRowComponent],
  template: `
    <ul>
      @for (item of items(); track item) {
        <app-item-row [name]="item" />
      }
    </ul>
  `,
})
export class AppComponent {
  items = signal(["Milk", "Bread", "Apples"]);

  removeItem(name: string) {
    this.items.update((list) => list.filter((x) => x !== name));
  }
}

==> app/item-row.component.ts <==
import { Component, Input } from "@angular/core";

@Component({
  selector: "app-item-row",
  standalone: true,
  template: `
    <li>
      <span>{{ name }}</span>
      <button>Remove</button>
    </li>
  `,
})
export class ItemRowComponent {
  @Input() name = "";
}
=== solution
==> app/app.component.ts <==
import { Component, signal } from "@angular/core";
import { ItemRowComponent } from "./item-row.component";

@Component({
  selector: "app-root",
  standalone: true,
  imports: [ItemRowComponent],
  template: `
    <ul>
      @for (item of items(); track item) {
        <app-item-row [name]="item" (deleted)="removeItem($event)" />
      }
    </ul>
  `,
})
export class AppComponent {
  items = signal(["Milk", "Bread", "Apples"]);

  removeItem(name: string) {
    this.items.update((list) => list.filter((x) => x !== name));
  }
}

==> app/item-row.component.ts <==
import { Component, Input, Output, EventEmitter } from "@angular/core";

@Component({
  selector: "app-item-row",
  standalone: true,
  template: `
    <li>
      <span>{{ name }}</span>
      <button (click)="deleted.emit(name)">Remove</button>
    </li>
  `,
})
export class ItemRowComponent {
  @Input() name = "";
  @Output() deleted = new EventEmitter<string>();
}
=== tests
code | Uses @Output and EventEmitter | /@Output\s*\(\)[\s\S]*EventEmitter/
expr | Renders 3 rows initially | $$("app-item-row").length === 3
expr | Clicking Remove deletes that item from parent | (await $click("app-item-row:first-child button"), $$("app-item-row").length === 2 && $text("app-item-row:first-child span") === "Bread")
