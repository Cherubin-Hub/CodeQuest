---
title: Toggling Visibility with v-show
kind: theory_practice
---
=== theory
While `v-if` destroys and recreates elements in the DOM, **`v-show`** keeps the element rendered and simply toggles CSS `display: none`:

```vue
<p v-show="isOpen">Helpful details stay mounted here.</p>
```

Use `v-show` when something toggles very often (like dropdown menus or tabs), and `v-if` when a branch rarely changes or shouldn't mount until needed.
=== task
In `App.vue`:
1. Keep `open = ref(false)`.
2. Add `<button @click="open = !open">{{ open ? "Hide" : "Show" }}</button>`.
3. Add `<div class="drawer" v-show="open">Quick settings</div>`.
=== hint
Put `v-show="open"` directly on `<div class="drawer">`.
=== starter
<script setup>
import { ref } from "vue";

const open = ref(false);
</script>

<template>
  <button @click="open = !open">{{ open ? "Hide" : "Show" }}</button>
  <div class="drawer">Quick settings</div>
</template>
=== solution
<script setup>
import { ref } from "vue";

const open = ref(false);
</script>

<template>
  <button @click="open = !open">{{ open ? "Hide" : "Show" }}</button>
  <div class="drawer" v-show="open">Quick settings</div>
</template>
=== tests
code | Uses v-show="open" | /v-show\s*=\s*["']open["']/
expr | Drawer stays in DOM with display: none initially | $(".drawer") !== null && $(".drawer")?.style.display === "none"
expr | Clicking button reveals drawer | (await $click("button"), $(".drawer")?.style.display === "" && $text("button") === "Hide")
