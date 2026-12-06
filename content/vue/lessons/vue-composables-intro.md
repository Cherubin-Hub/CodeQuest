---
title: Extracting Logic into a Composable
kind: theory_practice
---
=== theory
A **composable** is a reusable JavaScript function (conventionally named `use...`) that encapsulates stateful Vue logic using `ref()`, `computed()`, or lifecycle hooks:

```js
// composables/useCounter.js
import { ref } from "vue";

export function useCounter(initial = 0) {
  const count = ref(initial);
  const inc = () => count.value++;
  const reset = () => (count.value = initial);
  return { count, inc, reset };
}
```

Any component can import `useCounter()` and get its own fresh, reactive counter state with one line!
=== task
1. In `composables/useCounter.js`, export `useCounter(initial = 0)` returning `{ count, inc, dec, reset }`:
   - `count = ref(initial)`
   - `inc()` adds 1
   - `dec()` subtracts 1
   - `reset()` sets `count.value = initial`
2. In `App.vue`, call `const { count, inc, dec, reset } = useCounter(10)` and wire `.dec`, `.inc`, `.reset`, and `<p class="val">{{ count }}</p>`.
=== hint
Destructuring `{ count, inc, dec, reset }` keeps `count` as a `ref`, so `{{ count }}` unwraps cleanly in `<template>`.
=== starter
==> App.vue <==
<script setup>
import { useCounter } from "./composables/useCounter.js";

const { count, inc, dec, reset } = useCounter(10);
</script>

<template>
  <p class="val">{{ count }}</p>
  <button class="dec" @click="dec">-</button>
  <button class="inc" @click="inc">+</button>
  <button class="reset" @click="reset">Reset</button>
</template>

==> composables/useCounter.js <==
import { ref } from "vue";

export function useCounter(initial = 0) {
  const count = ref(initial);
  return { count };
}
=== solution
==> App.vue <==
<script setup>
import { useCounter } from "./composables/useCounter.js";

const { count, inc, dec, reset } = useCounter(10);
</script>

<template>
  <p class="val">{{ count }}</p>
  <button class="dec" @click="dec">-</button>
  <button class="inc" @click="inc">+</button>
  <button class="reset" @click="reset">Reset</button>
</template>

==> composables/useCounter.js <==
import { ref } from "vue";

export function useCounter(initial = 0) {
  const count = ref(initial);
  const inc = () => count.value++;
  const dec = () => count.value--;
  const reset = () => {
    count.value = initial;
  };
  return { count, inc, dec, reset };
}
=== tests
expr | Starts at 10 | $text(".val") === "10"
expr | Increment, decrement, and reset work via composable | (await $click(".inc"), await $click(".inc"), $text(".val") === "12") && (await $click(".dec"), $text(".val") === "11") && (await $click(".reset"), $text(".val") === "10")
