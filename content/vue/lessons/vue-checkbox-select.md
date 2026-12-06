---
title: Checkboxes, Radios, and Select
kind: theory_practice
---
=== theory
`v-model` adapts automatically to different form controls:
- **Single checkbox** → binds to a **boolean** (`true` / `false`)
- **Multiple checkboxes** sharing the same array ref → binds to an **array** of checked `value`s!
- **Radio buttons** → binds to the selected `value` string
- **`<select>`** → binds to the selected `<option>`'s `value`

```vue
<input type="checkbox" value="vue" v-model="tags" />
<input type="checkbox" value="ts" v-model="tags" />
```
=== task
In `App.vue`:
1. Bind `<input name="dark" type="checkbox" v-model="dark" />` to `dark = ref(false)`.
2. Bind `<select name="plan" v-model="plan">` (`free`, `pro`, `team`) to `plan = ref("free")`.
3. Render `<p class="summary">Plan: {{ plan }} · Dark: {{ dark ? "on" : "off" }}</p>`.
=== hint
Put `v-model="dark"` on the checkbox and `v-model="plan"` on `<select>`.
=== starter
<script setup>
import { ref } from "vue";

const dark = ref(false);
const plan = ref("free");
</script>

<template>
  <label><input name="dark" type="checkbox" /> Dark mode</label>
  <select name="plan">
    <option value="free">Free</option>
    <option value="pro">Pro</option>
    <option value="team">Team</option>
  </select>
  <p class="summary">Plan: {{ plan }} · Dark: {{ dark ? "on" : "off" }}</p>
</template>
=== solution
<script setup>
import { ref } from "vue";

const dark = ref(false);
const plan = ref("free");
</script>

<template>
  <label><input name="dark" type="checkbox" v-model="dark" /> Dark mode</label>
  <select name="plan" v-model="plan">
    <option value="free">Free</option>
    <option value="pro">Pro</option>
    <option value="team">Team</option>
  </select>
  <p class="summary">Plan: {{ plan }} · Dark: {{ dark ? "on" : "off" }}</p>
</template>
=== tests
expr | Starts at Plan: free · Dark: off | $text(".summary") === "Plan: free · Dark: off"
expr | Checking dark and selecting pro updates summary | (await $click("input[name=dark]"), await $type("select[name=plan]", "pro"), $text(".summary") === "Plan: pro · Dark: on")
