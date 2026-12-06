## Slots
```html
<!-- Child Card.vue -->
<div class="card">
  <header><slot name="header">Default Title</slot></header>
  <main><slot></slot></main>
</div>

<!-- Parent -->
<Card>
  <template #header><h2>Custom Header</h2></template>
  <p>Main body content</p>
</Card>
```
## Dynamic components
```html
<component :is="activeComponent" />
```
