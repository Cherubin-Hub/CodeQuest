## Two-way binding with `v-model`
```html
<input v-model.trim="name" />
<input type="number" v-model.number="age" />
<input type="checkbox" v-model="agreed" />
<select v-model="role">...</select>
```
| Modifier | Effect |
|---|---|
| `.trim` | Trims leading/trailing whitespace |
| `.number` | Typecasts valid input to a number |
| `.lazy` | Syncs on `change` instead of `input` |
