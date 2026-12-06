## Built-in pipes
Import `CommonModule` (or individual pipes like `UpperCasePipe`, `CurrencyPipe`, `DatePipe`) in your component's `imports`:
```html
<p>{{ name | uppercase }}</p>
<p>{{ price | currency:'USD' }}</p>
<p>{{ score | number:'1.1-2' }}</p>
<p>{{ rate | percent }}</p>
<p>{{ createdAt | date:'mediumDate' }}</p>
```
## Custom pipe
```ts
@Pipe({ name: "shorten", standalone: true })
export class ShortenPipe implements PipeTransform {
  transform(value: string, limit = 20): string {
    return value.length > limit ? value.slice(0, limit) + "..." : value;
  }
}
```
