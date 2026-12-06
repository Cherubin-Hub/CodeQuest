---
title: Reactive State with ref()
kind: theory_practice
---
=== theory
Plain variables in `<script setup>` never trigger a screen update if you change them. To make a value **reactive**, wrap it with **`ref()`** from `"vue"`:

```vue
<script setup>
import { ref } from "vue";

const count = ref(0);
function inc() {
  count.value++;
}
</script>

<template>
  <p>{{ count }}</p>
</template>
```

Notice the golden rule of `ref()`:
- In **`<script setup>`**, read and write via **`.value`** (`count.value++`)
- In **`<template>`**, Vue **unwraps** it automatically (`{{ count }}`, no `.value`!)
=== task
In `App.vue`:
1. Import `ref` from `"vue"`.
2. Create `const energy = ref(100)` and `const status = ref("Ready")`.
3. Render `<p class="energy">Energy: {{ energy }}</p>` and `<p class="status">{{ status }}</p>`.
4. Add `<button @click="boost()">Boost</button>` where `boost()` adds `10` to `energy.value` and sets `status.value = "Boosted"`.
=== hint
Remember `energy.value += 10` inside `<script setup>`, and `{{ energy }}` (without `.value`) in `<template>`.
=== starter
<script setup>
// Import ref and create energy and status refs
</script>

<template>
  <p class="energy">Energy: </p>
  <p class="status"></p>
  <button>Boost</button>
</template>
=== solution
<script setup>
import { ref } from "vue";

const energy = ref(100);
const status = ref("Ready");

function boost() {
  energy.value += 10;
  status.value = "Boosted";
}
</script>

<template>
  <p class="energy">Energy: {{ energy }}</p>
  <p class="status">{{ status }}</p>
  <button @click="boost()">Boost</button>
</template>
=== tests
code | Uses ref() from vue | /import\s*\{[^}]*\bref\b[^}]*\}\s*from\s*["']vue["']/
expr | Starts at Energy: 100 and Ready | $text(".energy") === "Energy: 100" && $text(".status") === "Ready"
expr | Clicking Boost updates energy to 110 and status to Boosted | (await $click("button"), $text(".energy") === "Energy: 110" && $text(".status") === "Boosted")
