---
title: Recap Challenge
kind: mastery
---
=== theory
Let's put `signal()`, `.update()`, `.set()`, and `computed()` together in a **Coffee Order Builder**!
=== task
Complete `AppComponent`:
1. Keep `size = signal<"small" | "large">("small")` and `shots = signal(1)`.
2. Create a `computed` signal `price` that starts at `4` for `"small"` or `6` for `"large"`, plus `1` for each extra shot beyond 1 (`(this.shots() - 1)`).
3. Create a `computed` signal `summary` returning `` `${this.size()} · ${this.shots()} shot(s)` ``.
4. Wire the buttons:
   - `.toggle-size` switches between `"small"` and `"large"`
   - `.add-shot` increases `shots` by 1
   - `.reset` resets `size` to `"small"` and `shots` to `1`
5. Display `<p class="summary">{{ summary() }}</p>` and `<p class="price">{{ price() }} USD</p>`.
=== hint
Use `this.size.update((s) => (s === "small" ? "large" : "small"))` to toggle size, and `(this.size() === "large" ? 6 : 4) + (this.shots() - 1)` inside `computed()`.
=== starter
import { Component, signal, computed } from "@angular/core";

@Component({
  selector: "app-root",
  standalone: true,
  template: `
    <p class="summary"></p>
    <p class="price"></p>
    <button class="toggle-size">Toggle size</button>
    <button class="add-shot">+ Shot</button>
    <button class="reset">Reset</button>
  `,
})
export class AppComponent {
  size = signal<"small" | "large">("small");
  shots = signal(1);
}
=== solution
import { Component, signal, computed } from "@angular/core";

@Component({
  selector: "app-root",
  standalone: true,
  template: `
    <p class="summary">{{ summary() }}</p>
    <p class="price">{{ price() }} USD</p>
    <button class="toggle-size" (click)="toggleSize()">Toggle size</button>
    <button class="add-shot" (click)="addShot()">+ Shot</button>
    <button class="reset" (click)="resetOrder()">Reset</button>
  `,
})
export class AppComponent {
  size = signal<"small" | "large">("small");
  shots = signal(1);
  price = computed(() => (this.size() === "large" ? 6 : 4) + (this.shots() - 1));
  summary = computed(() => `${this.size()} · ${this.shots()} shot(s)`);

  toggleSize() {
    this.size.update((s) => (s === "small" ? "large" : "small"));
  }

  addShot() {
    this.shots.update((n) => n + 1);
  }

  resetOrder() {
    this.size.set("small");
    this.shots.set(1);
  }
}
=== tests
expr | Starts with small · 1 shot(s) and 4 USD | $text(".summary") === "small · 1 shot(s)" && $text(".price") === "4 USD"
expr | Toggling size and adding shots updates summary and price | (await $click(".toggle-size"), await $click(".add-shot"), await $click(".add-shot"), $text(".summary") === "large · 3 shot(s)" && $text(".price") === "8 USD")
expr | Reset returns to small and 4 USD | (await $click(".toggle-size"), await $click(".add-shot"), await $click(".reset"), $text(".summary") === "small · 1 shot(s)" && $text(".price") === "4 USD")
