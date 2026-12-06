## `@if`, `@else if`, `@else`
```html
@if (status === "loading") {
  <p>Loading...</p>
} @else if (status === "error") {
  <p>Something went wrong.</p>
} @else {
  <p>Ready!</p>
}
```
## `@for` and `@empty`
```html
@for (item of items; track item.id; let i = $index) {
  <li>{{ i + 1 }}. {{ item.name }}</li>
} @empty {
  <p>No items yet.</p>
}
```
Loop variables: `$index`, `$count`, `$first`, `$last`, `$even`, `$odd`.

## `@switch`
```html
@switch (role) {
  @case ("admin") { <span>Admin</span> }
  @default { <span>Member</span> }
}
```
