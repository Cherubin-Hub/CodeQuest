---
title: Key Filtering and Form Submit
kind: theory_practice
---
=== theory
Angular makes keyboard shortcuts effortless with **pseudo-events** like `(keydown.enter)` or `(keyup.escape)`:

```html
<input #box (keydown.enter)="submitTag(box.value); box.value = ''" />
```

Only pressing the `Enter` key triggers that handler — other keys are ignored automatically.

For `<form>` elements, listen to `(submit)="onSubmit($event)"`:

```ts
onSubmit(event: Event) {
  event.preventDefault();
  // handle the form values
}
```
=== task
Finish the command bar in `AppComponent`:
1. Start with `lastCommand = "none"`.
2. On the `<input #cmd type="text" />`, listen to `(keydown.enter)` so pressing Enter calls `run(cmd.value)` and clears `cmd.value = ""`.
3. Also wrap or wire a `<form (submit)="onFormSubmit($event, cmd)">` around the input and `<button type="submit">Run</button>` so submitting via button click also runs `cmd.value` and clears the input.
4. `run(text: string)` sets `this.lastCommand = text.trim() || "none"`.
5. Display `<p class="out">Last: {{ lastCommand }}</p>`.
=== hint
Put `(keydown.enter)="run(cmd.value); cmd.value = ''"` on the `<input>` (or let the form submit handle it) and call `event.preventDefault(); this.run(input.value); input.value = "";` inside `onFormSubmit`.
=== starter
import { Component } from "@angular/core";

@Component({
  selector: "app-root",
  standalone: true,
  template: `
    <form>
      <input #cmd type="text" placeholder="Type command" />
      <button type="submit">Run</button>
    </form>
    <p class="out">Last: {{ lastCommand }}</p>
  `,
})
export class AppComponent {
  lastCommand = "none";

  run(text: string) {
    this.lastCommand = text.trim() || "none";
  }
}
=== solution
import { Component } from "@angular/core";

@Component({
  selector: "app-root",
  standalone: true,
  template: `
    <form (submit)="onFormSubmit($event, cmd)">
      <input #cmd type="text" (keydown.enter)="run(cmd.value); cmd.value = ''" placeholder="Type command" />
      <button type="submit">Run</button>
    </form>
    <p class="out">Last: {{ lastCommand }}</p>
  `,
})
export class AppComponent {
  lastCommand = "none";

  run(text: string) {
    this.lastCommand = text.trim() || "none";
  }

  onFormSubmit(event: Event, input: HTMLInputElement) {
    event.preventDefault();
    this.run(input.value);
    input.value = "";
  }
}
=== tests
code | Uses (keydown.enter) | /\(keydown\.enter\)/
code | Uses (submit) | /\(submit\)/
expr | Pressing Enter runs the command and clears input | (await $type("input", "build"), await $keydown("input", "Enter"), $text(".out") === "Last: build" && $("input").value === "")
expr | Submitting the form also runs the command | (await $type("input", "deploy"), await $submit("form"), $text(".out") === "Last: deploy" && $("input").value === "")
