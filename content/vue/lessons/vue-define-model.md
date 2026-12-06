---
title: Two-Way Binding with defineModel()
kind: theory_practice
---
=== theory
Vue 3.4+ introduced **`defineModel()`** to make two-way `v-model` on your own custom components effortless!

Inside the child component:

```vue
<!-- Stepper.vue -->
<script setup>
const count = defineModel({ default: 0 });
</script>

<template>
  <button @click="count++">+</button>
  <span>{{ count }}</span>
</template>
```

Inside the parent:

```vue
<Stepper v-model="tickets" />
```

Reading or mutating `count.value` in the child automatically keeps `tickets.value` in sync in the parent!
=== task
1. In `components/QtyStepper.vue`, declare `const qty = defineModel({ default: 1 })`.
2. Wire `.dec` (`if (qty > 1) qty--` or a `dec()` function) and `.inc` (`qty++`), and show `<span class="val">{{ qty }}</span>`.
3. In `App.vue`, bind `<QtyStepper v-model="seats" />` to `seats = ref(2)` and show `<p class="cost">Total: {{ seats * 20 }} USD</p>`.
=== hint
Calling `const qty = defineModel({ default: 1 })` returns a ref, so in `<script setup>` you can write `function dec() { if (qty.value > 1) qty.value--; }`.
=== starter
==> App.vue <==
<script setup>
import { ref } from "vue";
import QtyStepper from "./components/QtyStepper.vue";

const seats = ref(2);
</script>

<template>
  <QtyStepper />
  <p class="cost">Total: {{ seats * 20 }} USD</p>
</template>

==> components/QtyStepper.vue <==
<script setup>
// Declare model with defineModel
</script>

<template>
  <div class="stepper">
    <button class="dec">-</button>
    <span class="val"></span>
    <button class="inc">+</button>
  </div>
</template>
=== solution
==> App.vue <==
<script setup>
import { ref } from "vue";
import QtyStepper from "./components/QtyStepper.vue";

const seats = ref(2);
</script>

<template>
  <QtyStepper v-model="seats" />
  <p class="cost">Total: {{ seats * 20 }} USD</p>
</template>

==> components/QtyStepper.vue <==
<script setup>
const qty = defineModel({ default: 1 });

function dec() {
  if (qty.value > 1) qty.value--;
}
</script>

<template>
  <div class="stepper">
    <button class="dec" @click="dec">-</button>
    <span class="val">{{ qty }}</span>
    <button class="inc" @click="qty++">+</button>
  </div>
</template>
=== tests
code | Uses defineModel in QtyStepper | /defineModel\s*\(/
code | Uses v-model on QtyStepper in App | /<QtyStepper[^>]*v-model/
expr | Starts synced at 2 and Total: 40 USD | $text(".stepper .val") === "2" && $text(".cost") === "Total: 40 USD"
expr | Incrementing updates both child and parent cost | (await $click(".inc"), $text(".stepper .val") === "3" && $text(".cost") === "Total: 60 USD")
expr | Decrementing stops at 1 | (await $click(".dec"), await $click(".dec"), await $click(".dec"), $text(".stepper .val") === "1" && $text(".cost") === "Total: 20 USD")
