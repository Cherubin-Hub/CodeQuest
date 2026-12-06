---
title: Conditional Rendering with v-if
kind: theory_practice
---
=== theory
Vue uses the **`v-if`**, **`v-else-if`**, and **`v-else`** directives on elements to conditionally render blocks:

```vue
<template>
  <p v-if="score >= 90">Grade: A</p>
  <p v-else-if="score >= 70">Grade: B</p>
  <p v-else>Keep practicing!</p>
</template>
```

`v-else-if` and `v-else` must immediately follow a `v-if` or `v-else-if` sibling element. When a condition is false, Vue leaves that element out of the DOM completely.
=== task
In `App.vue`:
1. Start with `status = ref("loading")`.
2. Add three buttons (`.set-load`, `.set-ready`, `.set-err`) setting `status` to `"loading"`, `"ready"`, and `"error"`.
3. Render `<p class="msg">` using `v-if`, `v-else-if`, and `v-else`:
   - `status === 'loading'` → `"Loading data..."`
   - `status === 'ready'` → `"Dashboard online"`
   - `v-else` → `"Failed to load"`
=== hint
Place `v-if="status === 'loading'"`, `v-else-if="status === 'ready'"`, and `v-else` on three adjacent `<p class="msg">` elements.
=== starter
<script setup>
import { ref } from "vue";

const status = ref("loading");
</script>

<template>
  <button class="set-load" @click="status = 'loading'">Load</button>
  <button class="set-ready" @click="status = 'ready'">Ready</button>
  <button class="set-err" @click="status = 'error'">Error</button>
  <!-- Add v-if / v-else-if / v-else here -->
</template>
=== solution
<script setup>
import { ref } from "vue";

const status = ref("loading");
</script>

<template>
  <button class="set-load" @click="status = 'loading'">Load</button>
  <button class="set-ready" @click="status = 'ready'">Ready</button>
  <button class="set-err" @click="status = 'error'">Error</button>
  <p class="msg" v-if="status === 'loading'">Loading data...</p>
  <p class="msg" v-else-if="status === 'ready'">Dashboard online</p>
  <p class="msg" v-else>Failed to load</p>
</template>
=== tests
code | Uses v-if, v-else-if, and v-else | /v-if[\s\S]*v-else-if[\s\S]*v-else/
expr | Starts at Loading data... | $text(".msg") === "Loading data..." && $$(".msg").length === 1
expr | Switching status updates rendered paragraph | (await $click(".set-ready"), $text(".msg") === "Dashboard online") && (await $click(".set-err"), $text(".msg") === "Failed to load")
