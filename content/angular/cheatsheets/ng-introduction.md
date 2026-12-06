## Standalone component
```ts
import { Component } from "@angular/core";

@Component({
  selector: "app-root",
  standalone: true,
  template: `<h1>{{ title }}</h1>`,
  styles: [`h1 { color: #c3002f; }`],
})
export class AppComponent {
  title = "Hello, Angular!";
}
```
## External template & styles
```ts
@Component({
  selector: "app-root",
  standalone: true,
  templateUrl: "./app.component.html",
  styleUrl: "./app.component.css",
})
export class AppComponent {}
```
`:host` inside component styles targets the component's own element.
