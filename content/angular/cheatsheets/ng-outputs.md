## `@Output()` and `output()`
```ts
// Decorator style
@Output() removed = new EventEmitter<number>();
// Modern signal-style output
saved = output<string>();
```
Emit to the parent: `this.saved.emit("Done")`.
Listen in parent: `<app-editor (saved)="onSaved($event)" />`.

## Two-way binding with `model()`
```ts
// Child
value = model(0);
// Parent
<app-stepper [(value)]="quantity" />
```
