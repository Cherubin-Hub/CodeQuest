---
title: Computed Properties
kind: theory_practice
---
=== theory
When a value can be derived from existing reactive state, use **`computed()`** instead of writing duplicate state:

```js
import { ref, computed } from "vue";

const price = ref(25);
const qty = ref(2);
const total = computed(() => price.value * qty.value);
```

A `computed` ref caches its result and only recalculates when `price.value` or `qty.value` actually changes!
=== task
In `App.vue`:
1. Import `computed` from `"vue"`.
2. Create `subtotal = computed(() => unitPrice.value * count.value)`.
3. Create `discount = computed(() => (count.value >= 5 ? 10 : 0))`.
4. Create `total = computed(() => subtotal.value - discount.value)`.
5. Render `.sub` (`Subtotal: {{ subtotal }}`), `.disc` (`Discount: {{ discount }}`), and `.total` (`Total: {{ total }}`).
=== hint
Remember to read `.value` inside `computed(() => ...)` callbacks!
=== starter
<script setup>
import { ref } from "vue";

const unitPrice = ref(12);
const count = ref(1);
</script>

<template>
  <p class="qty">Qty: {{ count }}</p>
  <button class="add" @click="count++">+1</button>
  <p class="sub">Subtotal: </p>
  <p class="disc">Discount: </p>
  <p class="total">Total: </p>
</template>
=== solution
<script setup>
import { ref, computed } from "vue";

const unitPrice = ref(12);
const count = ref(1);
const subtotal = computed(() => unitPrice.value * count.value);
const discount = computed(() => (count.value >= 5 ? 10 : 0));
const total = computed(() => subtotal.value - discount.value);
</script>

<template>
  <p class="qty">Qty: {{ count }}</p>
  <button class="add" @click="count++">+1</button>
  <p class="sub">Subtotal: {{ subtotal }}</p>
  <p class="disc">Discount: {{ discount }}</p>
  <p class="total">Total: {{ total }}</p>
</template>
=== tests
code | Uses computed() | /computed\s*\(/
expr | Starts at Subtotal: 12, Discount: 0, Total: 12 | $text(".sub") === "Subtotal: 12" && $text(".disc") === "Discount: 0" && $text(".total") === "Total: 12"
expr | Reaching 5 items applies 10 discount | (await $click(".add"), await $click(".add"), await $click(".add"), await $click(".add"), $text(".sub") === "Subtotal: 60" && $text(".disc") === "Discount: 10" && $text(".total") === "Total: 50")
