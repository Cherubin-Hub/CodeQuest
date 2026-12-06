---
title: Rendering Lists with v-for
kind: theory_practice
---
=== theory
Use **`v-for`** to loop over an array in `<template>`:

```vue
<ul>
  <li v-for="(fruit, index) in fruits" :key="fruit.id">
    {{ index + 1 }}. {{ fruit.name }}
  </li>
</ul>
```

Always provide a unique **`:key`** attribute (such as `item.id`) so Vue can reuse and reorder DOM elements efficiently instead of recreating the whole list.
=== task
Render the `languages` array in `App.vue`:
1. Inside `<ul class="langs">`, loop with `v-for="(lang, index) in languages"` and `:key="lang.id"`.
2. Each `<li>` should render `#{{ index + 1 }} {{ lang.name }}`.
=== hint
Write `<li v-for="(lang, index) in languages" :key="lang.id">#{{ index + 1 }} {{ lang.name }}</li>`.
=== starter
<script setup>
const languages = [
  { id: 1, name: "JavaScript" },
  { id: 2, name: "TypeScript" },
  { id: 3, name: "Vue" },
];
</script>

<template>
  <ul class="langs">
    <!-- Render list with v-for and :key -->
  </ul>
</template>
=== solution
<script setup>
const languages = [
  { id: 1, name: "JavaScript" },
  { id: 2, name: "TypeScript" },
  { id: 3, name: "Vue" },
];
</script>

<template>
  <ul class="langs">
    <li v-for="(lang, index) in languages" :key="lang.id">
      #{{ index + 1 }} {{ lang.name }}
    </li>
  </ul>
</template>
=== tests
code | Uses v-for with :key | /v-for[\s\S]*:key/
expr | Renders 3 numbered languages | $$("ul.langs li").length === 3 && $text("li:first-child") === "#1 JavaScript" && $text("li:last-child") === "#3 Vue"
