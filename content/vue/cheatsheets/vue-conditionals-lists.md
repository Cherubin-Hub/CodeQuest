## Conditionals
```html
<p v-if="status === 'ok'">Ready</p>
<p v-else-if="status === 'loading'">Loading...</p>
<p v-else>Offline</p>

<div v-show="isOpen">Visible via CSS display</div>
```
## Lists with `v-for`
```html
<li v-for="(item, index) in items" :key="item.id">
  {{ index + 1 }}. {{ item.name }}
</li>
```
Always pair `v-for` with a unique `:key` (like `item.id`).
