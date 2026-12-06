---
title: Expense Tracker
kind: mastery
xp: 25
gems: 5
---
=== theory
Build an **Expense Tracker** combining `ReactiveFormsModule`, `CurrencyPipe`, `UpperCasePipe`, `signal()`, and `computed()`!
=== task
Complete `AppComponent`:
1. Build `expenseForm = new FormGroup({ label: new FormControl("", Validators.required), category: new FormControl("food", Validators.required), amount: new FormControl("", [Validators.required, Validators.min(1)]) })`.
2. Keep `expenses = signal([{ id: 1, label: "Lunch", category: "food", amount: 14 }, { id: 2, label: "Train pass", category: "travel", amount: 36 }])` and `filterCategory = signal("all")`.
3. Create `visible = computed(...)` filtering by `filterCategory()` when not `"all"`, and `total = computed(() => this.visible().reduce((s, e) => s + e.amount, 0))`.
4. Render:
   - `[formGroup]="expenseForm"` with `(ngSubmit)="addExpense()"`, inputs `formControlName="label"`, `<select formControlName="category">` (`food`, `travel`, `gear`), `formControlName="amount"`, and submit button disabled when `expenseForm.invalid`.
   - Category filter buttons `.f-all`, `.f-food`, `.f-travel` setting `filterCategory.set(...)`.
   - `<p class="total">Total: {{ total() | currency:'USD' }}</p>`
   - `<ul class="list">` rendering `<li><span class="cat">{{ item.category | uppercase }}</span> {{ item.label }} — {{ item.amount | currency:'USD' }} <button class="del" (click)="remove(item.id)">×</button></li>`.
=== hint
Convert `Number(this.expenseForm.value.amount)` when adding a new expense so `total()` adds numbers rather than strings!
=== starter
import { Component, signal, computed } from "@angular/core";
import { CommonModule } from "@angular/common";
import { ReactiveFormsModule, FormGroup, FormControl, Validators } from "@angular/forms";

@Component({
  selector: "app-root",
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <h1>Expense Tracker</h1>
    <form>
      <input name="label" type="text" placeholder="Label" />
      <select name="category">
        <option value="food">Food</option>
        <option value="travel">Travel</option>
        <option value="gear">Gear</option>
      </select>
      <input name="amount" type="number" placeholder="Amount" />
      <button type="submit">Add expense</button>
    </form>
  `,
})
export class AppComponent {
  private nextId = 3;
  expenses = signal([
    { id: 1, label: "Lunch", category: "food", amount: 14 },
    { id: 2, label: "Train pass", category: "travel", amount: 36 },
  ]);
  filterCategory = signal("all");
}
=== solution
import { Component, signal, computed } from "@angular/core";
import { CommonModule } from "@angular/common";
import { ReactiveFormsModule, FormGroup, FormControl, Validators } from "@angular/forms";

@Component({
  selector: "app-root",
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <h1>Expense Tracker</h1>
    <form [formGroup]="expenseForm" (ngSubmit)="addExpense()">
      <input name="label" type="text" formControlName="label" placeholder="Label" />
      <select name="category" formControlName="category">
        <option value="food">Food</option>
        <option value="travel">Travel</option>
        <option value="gear">Gear</option>
      </select>
      <input name="amount" type="number" formControlName="amount" placeholder="Amount" />
      <button type="submit" [disabled]="expenseForm.invalid">Add expense</button>
    </form>

    <div class="filters">
      <button class="f-all" (click)="filterCategory.set('all')">All</button>
      <button class="f-food" (click)="filterCategory.set('food')">Food</button>
      <button class="f-travel" (click)="filterCategory.set('travel')">Travel</button>
    </div>

    <p class="total">Total: {{ total() | currency:'USD' }}</p>
    <ul class="list">
      @for (item of visible(); track item.id) {
        <li>
          <span class="cat">{{ item.category | uppercase }}</span> {{ item.label }} — {{ item.amount | currency:'USD' }}
          <button class="del" (click)="remove(item.id)">×</button>
        </li>
      } @empty {
        <li class="empty">No expenses found.</li>
      }
    </ul>
  `,
})
export class AppComponent {
  private nextId = 3;
  expenses = signal([
    { id: 1, label: "Lunch", category: "food", amount: 14 },
    { id: 2, label: "Train pass", category: "travel", amount: 36 },
  ]);
  filterCategory = signal("all");
  visible = computed(() =>
    this.filterCategory() === "all"
      ? this.expenses()
      : this.expenses().filter((e) => e.category === this.filterCategory()),
  );
  total = computed(() => this.visible().reduce((sum, e) => sum + e.amount, 0));

  expenseForm = new FormGroup({
    label: new FormControl("", Validators.required),
    category: new FormControl("food", Validators.required),
    amount: new FormControl("", [Validators.required, Validators.min(1)]),
  });

  addExpense() {
    if (this.expenseForm.invalid) return;
    const { label, category, amount } = this.expenseForm.value;
    this.expenses.update((list) => [
      ...list,
      { id: this.nextId++, label: String(label).trim(), category: String(category), amount: Number(amount) },
    ]);
    this.expenseForm.reset({ label: "", category: "food", amount: "" });
  }

  remove(id: number) {
    this.expenses.update((list) => list.filter((e) => e.id !== id));
  }
}
=== tests
expr | Starts with $50.00 total and 2 formatted expenses | $text(".total") === "Total: $50.00" && $$("ul.list li").length === 2 && $text("li:first-child .cat") === "FOOD"
expr | Filtering by Food updates list and total to $14.00 | (await $click(".f-food"), $$("ul.list li").length === 1 && $text(".total") === "Total: $14.00")
expr | Adding an expense updates list and total | (await $type("input[name=label]", "Coffee"), await $type("input[name=amount]", "6"), await $submit("form"), $text(".total") === "Total: $56.00" && $$("ul.list li").length === 3)
