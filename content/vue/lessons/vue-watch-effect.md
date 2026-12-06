---
title: Automatic Tracking with watchEffect()
kind: theory_practice
---
=== theory
If you don't want to list the watched dependencies separately, use **`watchEffect()`**:

```js
import { ref, watchEffect } from "vue";

const theme = ref("light");
watchEffect(() => {
  console.log("Theme:", theme.value);
});
```

Unlike `watch()`, `watchEffect()` runs **immediately** once and automatically re-runs whenever any reactive value read inside it changes!
=== task
In `App.vue`:
1. Import `watchEffect` from `"vue"`.
2. Call `watchEffect(() => { console.log(\`Mode: \${mode.value} (\${zoom.value}%)\`); })`.
3. Wire `.toggle` to switch `mode` between `"day"` and `"night"`, and `.zoom` to add `25` to `zoom`.
=== hint
Both `mode.value` and `zoom.value` are read inside `watchEffect`, so changing either re-runs the logger automatically!
=== starter
<script setup>
import { ref } from "vue";

const mode = ref("day");
const zoom = ref(100);
</script>

<template>
  <p class="info">{{ mode }} · {{ zoom }}%</p>
  <button class="toggle" @click="mode = mode === 'day' ? 'night' : 'day'">Toggle Mode</button>
  <button class="zoom" @click="zoom += 25">+25%</button>
</template>
=== solution
<script setup>
import { ref, watchEffect } from "vue";

const mode = ref("day");
const zoom = ref(100);

watchEffect(() => {
  console.log(`Mode: ${mode.value} (${zoom.value}%)`);
});
</script>

<template>
  <p class="info">{{ mode }} · {{ zoom }}%</p>
  <button class="toggle" @click="mode = mode === 'day' ? 'night' : 'day'">Toggle Mode</button>
  <button class="zoom" @click="zoom += 25">+25%</button>
</template>
=== tests
code | Uses watchEffect() | /watchEffect\s*\(/
output | Logs initial Mode: day (100%) | Mode: day (100%)
expr | Updating mode or zoom re-runs watchEffect | (await $click(".toggle"), await $click(".zoom"), $logs().includes("Mode: night (100%)") && $logs().includes("Mode: night (125%)"))
