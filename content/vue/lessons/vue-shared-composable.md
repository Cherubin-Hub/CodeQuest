---
title: Sharing State Across Components
kind: theory_practice
---
=== theory
If you create a `ref()` **inside** `useCart()`, each component calling `useCart()` gets a separate copy.

If you define the `ref()` at the **module top level** (outside the `export function useCart()`), **every component** calling `useCart()` shares the exact same reactive state!

```js
const items = ref([]); // shared across all callers!

export function useCart() {
  const add = (item) => items.value.push(item);
  return { items, add };
}
```
=== task
1. In `composables/useCart.js`, declare `items = ref([])` at module level and export `useCart()` returning `{ items, count, addItem, clear }`, where `count = computed(() => items.value.length)`.
2. In `components/NavBadge.vue`, call `const { count } = useCart()` and render `<span class="badge">Cart: {{ count }}</span>`.
3. In `App.vue`, call `const { items, addItem, clear } = useCart()`, render `<NavBadge />`, `<button class="add" @click="addItem('Sticker')">Add Sticker</button>`, `<button class="clear" @click="clear">Clear</button>`, and list `items`.
=== hint
Moving `const items = ref([])` above `export function useCart()` makes it a single shared state across both `NavBadge.vue` and `App.vue`!
=== starter
==> App.vue <==
<script setup>
import NavBadge from "./components/NavBadge.vue";
import { useCart } from "./composables/useCart.js";

const { items, addItem, clear } = useCart();
</script>

<template>
  <NavBadge />
  <button class="add" @click="addItem('Sticker')">Add Sticker</button>
  <button class="clear" @click="clear">Clear</button>
  <ul class="items">
    <li v-for="(item, i) in items" :key="i">{{ item }}</li>
  </ul>
</template>

==> components/NavBadge.vue <==
<script setup>
import { useCart } from "../composables/useCart.js";

const { count } = useCart();
</script>

<template>
  <span class="badge">Cart: {{ count }}</span>
</template>

==> composables/useCart.js <==
import { ref, computed } from "vue";

export function useCart() {
  const items = ref([]);
  const count = computed(() => items.value.length);
  const addItem = (name) => items.value.push(name);
  const clear = () => (items.value = []);
  return { items, count, addItem, clear };
}
=== solution
==> App.vue <==
<script setup>
import NavBadge from "./components/NavBadge.vue";
import { useCart } from "./composables/useCart.js";

const { items, addItem, clear } = useCart();
</script>

<template>
  <NavBadge />
  <button class="add" @click="addItem('Sticker')">Add Sticker</button>
  <button class="clear" @click="clear">Clear</button>
  <ul class="items">
    <li v-for="(item, i) in items" :key="i">{{ item }}</li>
  </ul>
</template>

==> components/NavBadge.vue <==
<script setup>
import { useCart } from "../composables/useCart.js";

const { count } = useCart();
</script>

<template>
  <span class="badge">Cart: {{ count }}</span>
</template>

==> composables/useCart.js <==
import { ref, computed } from "vue";

const items = ref([]);
const count = computed(() => items.value.length);

export function useCart() {
  const addItem = (name) => items.value.push(name);
  const clear = () => {
    items.value = [];
  };
  return { items, count, addItem, clear };
}
=== tests
expr | Starts at Cart: 0 | $text(".badge") === "Cart: 0"
expr | Adding updates both NavBadge and App list | (await $click(".add"), await $click(".add"), $text(".badge") === "Cart: 2" && $$("ul.items li").length === 2)
expr | Clearing resets NavBadge to Cart: 0 | (await $click(".add"), await $click(".clear"), $text(".badge") === "Cart: 0" && $$("ul.items li").length === 0)
