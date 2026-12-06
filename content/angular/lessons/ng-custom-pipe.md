---
title: Creating a Custom Pipe
kind: theory_practice
---
=== theory
When built-in pipes aren't enough, you can build your own standalone pipe with **`@Pipe`**:

```ts
import { Pipe, PipeTransform } from "@angular/core";

@Pipe({ name: "exclaim", standalone: true })
export class ExclaimPipe implements PipeTransform {
  transform(value: string, count = 1): string {
    return value + "!".repeat(count);
  }
}
```

Import `ExclaimPipe` into a component's `imports` array and use it anywhere in the template: `{{ "Ready" | exclaim:3 }}` → `Ready!!!`.
=== task
Build a `TruncatePipe` in `app/truncate.pipe.ts` and use it in `app/app.component.ts`:
1. Decorate `TruncatePipe` with `@Pipe({ name: "truncate", standalone: true })`.
2. Implement `transform(value: string, limit = 12): string`: if `value.length > limit`, return `value.slice(0, limit) + "..."`; otherwise return `value`.
3. Import `TruncatePipe` into `AppComponent`'s `imports` and render `<p class="short">{{ bio | truncate:10 }}</p>` and `<p class="default">{{ note | truncate }}</p>`.
=== hint
Put `TruncatePipe` in `imports: [TruncatePipe]` inside `AppComponent`.
=== starter
==> app/app.component.ts <==
import { Component } from "@angular/core";

@Component({
  selector: "app-root",
  standalone: true,
  imports: [],
  template: `
    <p class="short">{{ bio }}</p>
    <p class="default">{{ note }}</p>
  `,
})
export class AppComponent {
  bio = "Angular developer from Seattle";
  note = "Short note";
}

==> app/truncate.pipe.ts <==
import { Pipe, PipeTransform } from "@angular/core";

// Create TruncatePipe here
=== solution
==> app/app.component.ts <==
import { Component } from "@angular/core";
import { TruncatePipe } from "./truncate.pipe";

@Component({
  selector: "app-root",
  standalone: true,
  imports: [TruncatePipe],
  template: `
    <p class="short">{{ bio | truncate:10 }}</p>
    <p class="default">{{ note | truncate }}</p>
  `,
})
export class AppComponent {
  bio = "Angular developer from Seattle";
  note = "Short note";
}

==> app/truncate.pipe.ts <==
import { Pipe, PipeTransform } from "@angular/core";

@Pipe({ name: "truncate", standalone: true })
export class TruncatePipe implements PipeTransform {
  transform(value: string, limit = 12): string {
    return value.length > limit ? value.slice(0, limit) + "..." : value;
  }
}
=== tests
code | Uses @Pipe decorator with name truncate | /@Pipe\s*\(\s*\{\s*name\s*:\s*["']truncate["']/
expr | Truncates bio to 10 characters plus ... | $text(".short") === "Angular de..."
expr | Keeps short note unchanged | $text(".default") === "Short note"
