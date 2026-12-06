## Creating a service
```ts
import { Injectable, signal } from "@angular/core";

@Injectable({ providedIn: "root" })
export class CounterService {
  count = signal(0);
  increment() { this.count.update((n) => n + 1); }
}
```
## Injecting a service
```ts
// With inject() (modern)
private counter = inject(CounterService);

// Or via constructor
constructor(private counter: CounterService) {}
```
`providedIn: "root"` creates one shared instance for the whole app.
