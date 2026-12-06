---
title: Watching Changes with watch()
kind: theory_practice
---
=== theory
While `computed()` calculates a derived value, **`watch()`** runs side effects — like logging, saving drafts, or calling APIs — whenever a specific reactive source changes:

```js
import { ref, watch } from "vue";

const query = ref("");
watch(query, (newVal, oldVal) => {
  console.log(`Changed from "${oldVal}" to "${newVal}"`);
});
```

`watch()` is lazy by default (it waits for the first change), and gives you both the new and previous values!
=== task
In `App.vue`:
1. Import `watch` from `"vue"`.
2. Watch `step` (`ref(1)`) so whenever `step` changes, it updates `history.value = \`\${oldVal} -> \${newVal}\`` and logs `Step: ${newVal}` with `console.log(...)`.
3. Wire `<button @click="step++">Next</button>` and display `<p class="step">Step {{ step }}</p>` and `<p class="hist">{{ history }}</p>`.
=== hint
Pass `(newVal, oldVal) => { ... }` as the second argument to `watch(step, ...)`.
=== starter
<script setup>
import { ref } from "vue";

const step = ref(1);
const history = ref("initial");
</script>

<template>
  <p class="step">Step {{ step }}</p>
  <p class="hist">{{ history }}</p>
  <button @click="step++">Next</button>
</template>
=== solution
<script setup>
import { ref, watch } from "vue";

const step = ref(1);
const history = ref("initial");

watch(step, (newVal, oldVal) => {
  history.value = `${oldVal} -> ${newVal}`;
  console.log(`Step: ${newVal}`);
});
</script>

<template>
  <p class="step">Step {{ step }}</p>
  <p class="hist">{{ history }}</p>
  <button @click="step++">Next</button>
</template>
=== tests
code | Uses watch(step, ...) | /watch\s*\(\s*step/
expr | Starts at Step 1 and initial | $text(".step") === "Step 1" && $text(".hist") === "initial"
expr | Clicking Next triggers watch with old and new values | (await $click("button"), $text(".step") === "Step 2" && $text(".hist") === "1 -> 2" && $logs().includes("Step: 2"))
