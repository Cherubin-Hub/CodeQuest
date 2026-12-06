---
title: v-model Modifiers
kind: theory_practice
---
=== theory
`v-model` supports three built-in modifiers:

- **`.trim`**: removes leading and trailing spaces automatically
- **`.number`**: converts numeric input into a JavaScript `number` (instead of a string!)
- **`.lazy`**: updates on `change` (blur/Enter) instead of every keystroke

```vue
<input v-model.trim="username" />
<input type="number" v-model.number="quantity" />
```
=== task
In `App.vue`:
1. Bind `v-model.trim="code"` on `<input name="code" type="text" />`.
2. Bind `v-model.number="qty"` on `<input name="qty" type="number" />`.
3. Render `<p class="out">{{ code }} × {{ qty }} = {{ qty * 5 }}</p>`.
=== hint
Without `.number`, `qty` would be a string; with `v-model.number="qty"`, `typeof qty === "number"`!
=== starter
<script setup>
import { ref } from "vue";

const code = ref("ABC");
const qty = ref(2);
</script>

<template>
  <input name="code" type="text" />
  <input name="qty" type="number" />
  <p class="out">{{ code }} × {{ qty }} = {{ qty * 5 }}</p>
</template>
=== solution
<script setup>
import { ref } from "vue";

const code = ref("ABC");
const qty = ref(2);
</script>

<template>
  <input name="code" type="text" v-model.trim="code" />
  <input name="qty" type="number" v-model.number="qty" />
  <p class="out">{{ code }} × {{ qty }} = {{ qty * 5 }}</p>
</template>
=== tests
code | Uses v-model.trim and v-model.number | /v-model\.trim[\s\S]*v-model\.number/
expr | Trims spaces and converts qty to number | (await $type("input[name=code]", "  VIP "), await $type("input[name=qty]", "4"), $text(".out") === "VIP × 4 = 20")
