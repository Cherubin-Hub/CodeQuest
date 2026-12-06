---
title: Running Setup on Mount with onMounted
kind: theory_practice
---
=== theory
When a component finishes rendering its DOM elements for the first time, Vue calls any callback registered with **`onMounted()`**:

```vue
<script setup>
import { ref, onMounted } from "vue";

const ready = ref(false);
onMounted(() => {
  ready.value = true;
  console.log("Component mounted!");
});
</script>
```

Use `onMounted` when you need the component's DOM elements to exist already (for instance, reading measurements, focusing inputs, or starting setup logic).
=== task
In `App.vue`:
1. Import `onMounted` from `"vue"`.
2. Inside `onMounted(() => { ... })`, set `status.value = "Loaded"` and log `"App mounted"` with `console.log("App mounted")`.
3. Render `<p class="status">{{ status }}</p>`.
=== hint
Notice `onMounted` fires right after the initial DOM render, so `status.value = "Loaded"` updates the screen right away.
=== starter
<script setup>
import { ref } from "vue";

const status = ref("Loading");
</script>

<template>
  <p class="status">{{ status }}</p>
</template>
=== solution
<script setup>
import { ref, onMounted } from "vue";

const status = ref("Loading");

onMounted(() => {
  status.value = "Loaded";
  console.log("App mounted");
});
</script>

<template>
  <p class="status">{{ status }}</p>
</template>
=== tests
code | Uses onMounted() | /onMounted\s*\(/
output | Logs App mounted on mount | App mounted
expr | Status updates to Loaded | $text(".status") === "Loaded"
