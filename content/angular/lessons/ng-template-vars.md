---
title: Template Reference Variables
kind: theory_practice
---
=== theory
Instead of passing `$event` on every keystroke, you can give an element in your template a `#name` — called a **template reference variable**:

```html
<input #itemInput type="text" placeholder="Add item" />
<button (click)="addItem(itemInput.value); itemInput.value = ''">
  Add
</button>
```

Because `#itemInput` points directly to the `<input>` DOM element, you can read `itemInput.value` or call `itemInput.focus()` right from the template!
=== task
Build a quick greeting setter using a template reference variable:
1. Add `<input #nameBox type="text" placeholder="Enter name" />`.
2. Add `<button (click)="setName(nameBox.value); nameBox.value = ''">Apply</button>`.
3. In `AppComponent`, start with `guest = "Friend"` and implement `setName(value: string)` to set `this.guest = value.trim() || "Friend"`.
4. Render `<h1>Hello, {{ guest }}!</h1>`.
=== hint
Place `#nameBox` directly on the `<input>` tag, then pass `nameBox.value` into `setName(nameBox.value)` inside `(click)`.
=== starter
import { Component } from "@angular/core";

@Component({
  selector: "app-root",
  standalone: true,
  template: `
    <h1>Hello, {{ guest }}!</h1>
    <input type="text" placeholder="Enter name" />
    <button>Apply</button>
  `,
})
export class AppComponent {
  guest = "Friend";

  setName(value: string) {
    this.guest = value.trim() || "Friend";
  }
}
=== solution
import { Component } from "@angular/core";

@Component({
  selector: "app-root",
  standalone: true,
  template: `
    <h1>Hello, {{ guest }}!</h1>
    <input #nameBox type="text" placeholder="Enter name" />
    <button (click)="setName(nameBox.value); nameBox.value = ''">Apply</button>
  `,
})
export class AppComponent {
  guest = "Friend";

  setName(value: string) {
    this.guest = value.trim() || "Friend";
  }
}
=== tests
code | Declares a template reference variable with # | /#[A-Za-z_]\w*/
expr | Starts with Hello, Friend! | $text("h1") === "Hello, Friend!"
expr | Clicking Apply updates greeting and clears input | (await $type("input", "Maya"), await $click("button"), $text("h1") === "Hello, Maya!" && $("input").value === "")
