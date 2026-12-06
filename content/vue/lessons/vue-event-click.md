---
title: Click Events with @click
kind: theory_practice
---
=== theory
To listen to DOM events in Vue, use `v-on:` or its **`@`** shorthand:

```vue
<button @click="count++">Add 1</button>
<button @click="reset">Reset</button>
```

Notice that `@click` works with **both**:
- **Inline statements**: `@click="count++"`
- **Method names**: `@click="reset"` (or `@click="reset()"`)
=== task
Build a score counter in `App.vue`:
1. Start with `score = ref(0)`.
2. Write `addPoints(amount)` to add `amount` to `score.value`, and `reset()` to set `score.value = 0`.
3. Render `<p class="score">Score: {{ score }}</p>`, `<button class="p1" @click="addPoints(1)">+1</button>`, `<button class="p5" @click="addPoints(5)">+5</button>`, and `<button class="reset" @click="reset">Reset</button>`.
=== hint
Both `@click="reset"` and `@click="reset()"` call `reset` when clicked.
=== starter
<script setup>
import { ref } from "vue";

const score = ref(0);
</script>

<template>
  <p class="score">Score: {{ score }}</p>
  <button class="p1">+1</button>
  <button class="p5">+5</button>
  <button class="reset">Reset</button>
</template>
=== solution
<script setup>
import { ref } from "vue";

const score = ref(0);

function addPoints(amount) {
  score.value += amount;
}

function reset() {
  score.value = 0;
}
</script>

<template>
  <p class="score">Score: {{ score }}</p>
  <button class="p1" @click="addPoints(1)">+1</button>
  <button class="p5" @click="addPoints(5)">+5</button>
  <button class="reset" @click="reset">Reset</button>
</template>
=== tests
expr | Starts at Score: 0 | $text(".score") === "Score: 0"
expr | +1 and +5 buttons add to score | (await $click(".p1"), await $click(".p5"), $text(".score") === "Score: 6")
expr | Reset returns score to 0 | (await $click(".p5"), await $click(".reset"), $text(".score") === "Score: 0")
code | Uses @click bindings | /@click\s*=/
