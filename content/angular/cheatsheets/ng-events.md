## Event binding
```html
<button (click)="increment()">Add</button>
<input (input)="onInput($event)" (keydown.enter)="save()" />
<form (submit)="onSubmit($event)">...</form>
```
Inside `(input)`: read `$event.target.value`.

## Template reference variables
```html
<input #box type="text" />
<button (click)="add(box.value)">Add</button>
```
`#box` gives you a direct reference to that element inside the template.
