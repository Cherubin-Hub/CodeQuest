---
title: Writable Computed Properties
kind: theory_practice
---
=== theory
Most `computed()` properties are read-only, but you can make one **writable** by passing an object with `{ get(), set(value) }`:

```js
const firstName = ref("Ada");
const lastName = ref("Lovelace");

const fullName = computed({
  get: () => `${firstName.value} ${lastName.value}`,
  set: (val) => {
    const [first = "", last = ""] = val.split(" ");
    firstName.value = first;
    lastName.value = last;
  },
});
```

Assigning `fullName.value = "Grace Hopper"` automatically updates both `firstName` and `lastName`!
=== task
In `App.vue`:
1. Create a writable `computed` property `celsius` and `fahrenheit`:
   - Keep `celsius = ref(0)`.
   - Define `fahrenheit = computed({ get: () => Math.round((celsius.value * 9) / 5 + 32), set: (f) => { celsius.value = Math.round(((f - 32) * 5) / 9); } })`.
2. Display `<p class="c">{{ celsius }} C</p>` and `<p class="f">{{ fahrenheit }} F</p>`.
3. Wire `.set-c` to set `celsius = 100` and `.set-f` to set `fahrenheit = 32`!
=== hint
Inside `<template>`, `@click="fahrenheit = 32"` triggers the `set` function of your writable `computed`!
=== starter
<script setup>
import { ref, computed } from "vue";

const celsius = ref(0);
</script>

<template>
  <p class="c">{{ celsius }} C</p>
  <p class="f"> F</p>
  <button class="set-c" @click="celsius = 100">Boiling (100 C)</button>
  <button class="set-f" @click="fahrenheit = 32">Freezing (32 F)</button>
</template>
=== solution
<script setup>
import { ref, computed } from "vue";

const celsius = ref(0);
const fahrenheit = computed({
  get: () => Math.round((celsius.value * 9) / 5 + 32),
  set: (f) => {
    celsius.value = Math.round(((f - 32) * 5) / 9);
  },
});
</script>

<template>
  <p class="c">{{ celsius }} C</p>
  <p class="f">{{ fahrenheit }} F</p>
  <button class="set-c" @click="celsius = 100">Boiling (100 C)</button>
  <button class="set-f" @click="fahrenheit = 32">Freezing (32 F)</button>
</template>
=== tests
code | Uses computed with get and set | /computed\s*\(\s*\{[\s\S]*get[\s\S]*set/
expr | Starts at 0 C and 32 F | $text(".c") === "0 C" && $text(".f") === "32 F"
expr | Setting 100 C updates F to 212 F, and setting 32 F resets C to 0 C | (await $click(".set-c"), $text(".c") === "100 C" && $text(".f") === "212 F") && (await $click(".set-f"), $text(".c") === "0 C" && $text(".f") === "32 F")
