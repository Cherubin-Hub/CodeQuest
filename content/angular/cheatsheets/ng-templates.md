## Interpolation
```html
<h1>{{ title }}</h1>
<p>Next level: {{ level + 1 }}</p>
<p>{{ getSummary() }}</p>
```
## Property, class & style binding
| Syntax | Sets | Example |
|---|---|---|
| `[prop]="expr"` | DOM property | `[disabled]="isBusy"` |
| `[attr.name]="expr"` | HTML attribute | `[attr.aria-label]="label"` |
| `[class.name]="expr"` | CSS class toggle | `[class.active]="isSelected"` |
| `[style.prop]="expr"` | Inline CSS style | `[style.color]="accent"` |
