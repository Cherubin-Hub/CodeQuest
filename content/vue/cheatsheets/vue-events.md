## Event binding `@`
```html
<button @click="increment">+1</button>
<button @click="add(5)">+5</button>
<input @input="onType($event)" />
```
## Modifiers
| Modifier | Effect |
|---|---|
| `.prevent` | Calls `event.preventDefault()` |
| `.stop` | Calls `event.stopPropagation()` |
| `.once` | Fires the listener at most once |
| `.enter` / `.esc` | Runs only on that key |
