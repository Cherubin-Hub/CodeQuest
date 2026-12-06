---
title: Updating Signals
kind: theory_practice
---
=== theory
Writable signals give you two methods to change their value:

- **`.set(newValue)`** replaces the value directly:
  ```ts
  this.score.set(0);
  ```
- **`.update(fn)`** computes the next value from the previous one:
  ```ts
  this.score.update((current) => current + 10);
  ```

Whenever you call `.set()` or `.update()`, Angular automatically re-renders every template expression that reads that signal.
=== task
Build a volume control in `AppComponent`:
1. Start with `volume = signal(50)`.
2. `increase()` uses `.update(...)` to add `10` (capped at `100` using `Math.min(100, v + 10)`).
3. `decrease()` uses `.update(...)` to subtract `10` (floored at `0` using `Math.max(0, v - 10)`).
4. `mute()` uses `.set(0)`.
5. Wire the three buttons (`.up`, `.down`, `.mute`) and display `<p class="vol">Volume: {{ volume() }}%</p>`.
=== hint
Use `this.volume.update((v) => Math.min(100, v + 10))` for `increase()` and `this.volume.set(0)` for `mute()`.
=== starter
import { Component, signal } from "@angular/core";

@Component({
  selector: "app-root",
  standalone: true,
  template: `
    <p class="vol">Volume: {{ volume() }}%</p>
    <button class="down" (click)="decrease()">-10</button>
    <button class="up" (click)="increase()">+10</button>
    <button class="mute" (click)="mute()">Mute</button>
  `,
})
export class AppComponent {
  volume = signal(50);

  increase() {}
  decrease() {}
  mute() {}
}
=== solution
import { Component, signal } from "@angular/core";

@Component({
  selector: "app-root",
  standalone: true,
  template: `
    <p class="vol">Volume: {{ volume() }}%</p>
    <button class="down" (click)="decrease()">-10</button>
    <button class="up" (click)="increase()">+10</button>
    <button class="mute" (click)="mute()">Mute</button>
  `,
})
export class AppComponent {
  volume = signal(50);

  increase() {
    this.volume.update((v) => Math.min(100, v + 10));
  }

  decrease() {
    this.volume.update((v) => Math.max(0, v - 10));
  }

  mute() {
    this.volume.set(0);
  }
}
=== tests
code | Uses .update() and .set() | /\.update\s*\([\s\S]*\.set\s*\(/
expr | Starts at Volume: 50% | $text(".vol") === "Volume: 50%"
expr | Clicking +10 increases volume up to 100 | (await $click(".up"), await $click(".up"), $text(".vol") === "Volume: 70%")
expr | Clicking -10 decreases volume | (await $click(".down"), $text(".vol") === "Volume: 40%")
expr | Clicking Mute sets volume to 0% | (await $click(".mute"), $text(".vol") === "Volume: 0%")
