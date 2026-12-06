---
title: Style Binding
kind: theory_practice
---
=== theory
Just like `:class`, **`:style`** accepts a JavaScript object mapping CSS properties to reactive values:

```vue
<p :style="{ color: textColor, fontSize: size + 'px' }">
  Resizable text
</p>
```

You can use camelCase property names (`fontSize`, `backgroundColor`) or quoted kebab-case (`'font-size'`).
=== task
In `App.vue`:
1. Start with `accent = ref("#35495e")` and `fontSize = ref(16)`.
2. Bind `:style="{ color: accent, fontSize: fontSize + 'px' }"` on `<p class="sample">Styled text</p>`.
3. Wire `<button class="grow" @click="fontSize += 4">Bigger</button>` and `<button class="green" @click="accent = '#41b883'">Green</button>`.
=== hint
Remember to append `+ 'px'` to `fontSize` inside `:style` so it becomes a valid CSS length like `'20px'`.
=== starter
<script setup>
import { ref } from "vue";

const accent = ref("#35495e");
const fontSize = ref(16);
</script>

<template>
  <p class="sample">Styled text</p>
  <button class="grow" @click="fontSize += 4">Bigger</button>
  <button class="green" @click="accent = '#41b883'">Green</button>
</template>
=== solution
<script setup>
import { ref } from "vue";

const accent = ref("#35495e");
const fontSize = ref(16);
</script>

<template>
  <p class="sample" :style="{ color: accent, fontSize: fontSize + 'px' }">Styled text</p>
  <button class="grow" @click="fontSize += 4">Bigger</button>
  <button class="green" @click="accent = '#41b883'">Green</button>
</template>
=== tests
code | Uses :style binding | /:style\s*=/
expr | Starts with 16px font size | $(".sample")?.style.fontSize === "16px" && !!$(".sample")?.style.color
expr | Clicking Bigger updates fontSize to 20px | (await $click(".grow"), $(".sample")?.style.fontSize === "20px")
expr | Clicking Green changes color | (await $click(".green"), $(".sample")?.style.color !== "rgb(53, 73, 94)")
