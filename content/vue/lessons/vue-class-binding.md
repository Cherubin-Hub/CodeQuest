---
title: Class Binding
kind: theory_practice
---
=== theory
Vue gives `:class` superpowers so you can toggle CSS classes cleanly with objects or arrays:

```vue
<!-- Object syntax: keys are class names, values are booleans -->
<div class="pill" :class="{ active: isSelected, error: hasError }">
  Status
</div>

<!-- Array syntax -->
<div :class="[baseClass, isLarge ? 'lg' : 'sm']">Box</div>
```

Static `class="pill"` and dynamic `:class="{ ... }"` combine automatically!
=== task
In `App.vue`:
1. Start with `isActive = ref(false)` and `hasError = ref(false)`.
2. Bind `:class="{ active: isActive, error: hasError }"` on `<div class="box">`.
3. Wire `.toggle-active` to flip `isActive = !isActive` and `.toggle-error` to flip `hasError = !hasError`.
=== hint
Put `:class="{ active: isActive, error: hasError }"` directly on `<div class="box">`.
=== starter
<script setup>
import { ref } from "vue";

const isActive = ref(false);
const hasError = ref(false);
</script>

<template>
  <div class="box">Box</div>
  <button class="toggle-active" @click="isActive = !isActive">Toggle Active</button>
  <button class="toggle-error" @click="hasError = !hasError">Toggle Error</button>
</template>
=== solution
<script setup>
import { ref } from "vue";

const isActive = ref(false);
const hasError = ref(false);
</script>

<template>
  <div class="box" :class="{ active: isActive, error: hasError }">Box</div>
  <button class="toggle-active" @click="isActive = !isActive">Toggle Active</button>
  <button class="toggle-error" @click="hasError = !hasError">Toggle Error</button>
</template>
=== tests
code | Uses :class object syntax | /:class\s*=\s*["']\s*\{/
expr | Box starts with neither active nor error | $(".box")?.classList.contains("active") === false && $(".box")?.classList.contains("error") === false
expr | Toggling buttons adds active and error classes | (await $click(".toggle-active"), await $click(".toggle-error"), $(".box")?.classList.contains("active") === true && $(".box")?.classList.contains("error") === true)
