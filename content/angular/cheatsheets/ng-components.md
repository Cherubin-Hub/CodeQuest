## Using a child component
Import the child class in `imports` and place its selector in the template:
```ts
@Component({
  selector: "app-root",
  standalone: true,
  imports: [BadgeComponent],
  template: `<app-badge [label]="status" />`,
})
```
## Inputs (`@Input` & `input()`)
```ts
// Decorator style
@Input() label = "New";

// Signal input style
count = input(0);
title = input.required<string>();
```
## Content projection
```html
<!-- Inside CardComponent template -->
<div class="card">
  <ng-content select="[card-title]"></ng-content>
  <ng-content></ng-content>
</div>
```
