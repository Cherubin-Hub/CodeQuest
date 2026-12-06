---
title: Reactive Objects with reactive()
kind: theory_practice
---
=== theory
While `ref()` works with any value (and requires `.value` in JS), **`reactive()`** wraps an object or array directly so you read and mutate its properties **without `.value`**:

```vue
<script setup>
import { reactive } from "vue";

const player = reactive({
  name: "Kai",
  coins: 10,
});

function collect() {
  player.coins += 5;
}
</script>
```

Note: `reactive()` only works for objects and arrays — for primitives like numbers, strings, or booleans, stick with `ref()`.
=== task
In `App.vue`:
1. Import `reactive` from `"vue"`.
2. Create `const cart = reactive({ owner: "Robin", items: ["Notebook", "Pen"] })`.
3. Write `addItem(label)` to push `label` into `cart.items` (`cart.items.push(label)`).
4. Render `<h1>{{ cart.owner }}'s Cart ({{ cart.items.length }})</h1>`, `<ul class="items">` with `v-for="(item, i) in cart.items" :key="i"`, and `<button @click="addItem('Sticker')">Add Sticker</button>`.
=== hint
Mutating `cart.items.push(label)` directly triggers Vue's reactivity!
=== starter
<script setup>
// Import reactive and create cart
</script>

<template>
  <h1></h1>
  <ul class="items"></ul>
  <button>Add Sticker</button>
</template>
=== solution
<script setup>
import { reactive } from "vue";

const cart = reactive({
  owner: "Robin",
  items: ["Notebook", "Pen"],
});

function addItem(label) {
  cart.items.push(label);
}
</script>

<template>
  <h1>{{ cart.owner }}'s Cart ({{ cart.items.length }})</h1>
  <ul class="items">
    <li v-for="(item, i) in cart.items" :key="i">{{ item }}</li>
  </ul>
  <button @click="addItem('Sticker')">Add Sticker</button>
</template>
=== tests
code | Uses reactive() from vue | /reactive\s*\(/
expr | Starts with 2 items | $text("h1") === "Robin's Cart (2)" && $$("ul.items li").length === 2
expr | Clicking Add Sticker pushes into reactive array | (await $click("button"), $text("h1") === "Robin's Cart (3)" && $text("li:last-child") === "Sticker")
