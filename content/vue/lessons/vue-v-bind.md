---
title: Attribute Binding with v-bind
kind: theory_practice
---
=== theory
Mustache syntax `{{ }}` only works inside element text — not inside HTML attributes! To bind an attribute dynamically, use **`v-bind:`** or its shorthand **`:`**:

```vue
<template>
  <img :src="logoUrl" :alt="logoAlt" />
  <button :disabled="isLoading">Save</button>
</template>
```

For boolean attributes like `disabled`, Vue includes the attribute when the value is truthy and omits it completely when `false`.
=== task
Update `<template>` in `App.vue`:
1. Bind `<img>` with `:src="posterUrl"` and `:alt="posterAlt"`.
2. Bind `<button>` with `:disabled="isLocked"`.
3. Add a toggle button `<button class="unlock" @click="isLocked = false">Unlock</button>`.
=== hint
Use `:src="posterUrl"`, `:alt="posterAlt"`, and `:disabled="isLocked"` on the elements in `<template>`.
=== starter
<script setup>
import { ref } from "vue";

const posterUrl = "https://vuejs.org/images/logo.png";
const posterAlt = "Vue Logo";
const isLocked = ref(true);
</script>

<template>
  <img />
  <button class="submit">Submit</button>
  <button class="unlock" @click="isLocked = false">Unlock</button>
</template>
=== solution
<script setup>
import { ref } from "vue";

const posterUrl = "https://vuejs.org/images/logo.png";
const posterAlt = "Vue Logo";
const isLocked = ref(true);
</script>

<template>
  <img :src="posterUrl" :alt="posterAlt" />
  <button class="submit" :disabled="isLocked">Submit</button>
  <button class="unlock" @click="isLocked = false">Unlock</button>
</template>
=== tests
code | Uses :src, :alt, and :disabled | /:src[\s\S]*:alt[\s\S]*:disabled/
expr | Image attributes are bound | $("img")?.getAttribute("src") === "https://vuejs.org/images/logo.png" && $("img")?.getAttribute("alt") === "Vue Logo"
expr | Submit starts disabled and enables on Unlock | $("button.submit")?.disabled === true && (await $click("button.unlock"), $("button.submit")?.disabled === false)
