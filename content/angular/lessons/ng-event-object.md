---
title: The $event Object
kind: theory_practice
---
=== theory
When a browser event fires, Angular makes the native DOM event available inside your binding as `$event`. You can pass `$event` straight to your handler method:

```html
<input (input)="onNameChange($event)" placeholder="Your name" />
<p>Hello, {{ name }}</p>
```

Inside the TypeScript class, read the input's text from `(event.target as HTMLInputElement).value`:

```ts
onNameChange(event: Event) {
  const target = event.target as HTMLInputElement;
  this.name = target.value;
}
```

Each keystroke fires `input`, updating `this.name` and the template right away.
=== task
Create a live character counter in `AppComponent`:
1. Start with `message = ""`.
2. Add an `onType(event: Event)` method that sets `this.message` to `(event.target as HTMLInputElement).value`.
3. In the template, bind `(input)="onType($event)"` on the `<input>` and display `<p class="preview">{{ message }}</p>` and `<p class="len">Length: {{ message.length }}</p>`.
=== hint
Pass `$event` into `onType($event)` on `(input)` and read `(event.target as HTMLInputElement).value` inside `onType`.
=== starter
import { Component } from "@angular/core";

@Component({
  selector: "app-root",
  standalone: true,
  template: `
    <input type="text" placeholder="Type a note" />
    <p class="preview">{{ message }}</p>
    <p class="len">Length: {{ message.length }}</p>
  `,
})
export class AppComponent {
  message = "";
}
=== solution
import { Component } from "@angular/core";

@Component({
  selector: "app-root",
  standalone: true,
  template: `
    <input type="text" (input)="onType($event)" placeholder="Type a note" />
    <p class="preview">{{ message }}</p>
    <p class="len">Length: {{ message.length }}</p>
  `,
})
export class AppComponent {
  message = "";

  onType(event: Event) {
    const input = event.target as HTMLInputElement;
    this.message = input.value;
  }
}
=== tests
code | Passes $event to onType | /\(input\)\s*=\s*["']onType\(\$event\)["']/
expr | Starts empty with Length: 0 | $text(".len") === "Length: 0"
expr | Typing updates preview and character length | (await $type("input", "Angular"), $text(".preview") === "Angular" && $text(".len") === "Length: 7")
