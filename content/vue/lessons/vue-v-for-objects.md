---
title: Iterating Objects, Ranges, and Templates
kind: theory_practice
---
=== theory
`v-for` works on more than arrays:
- **Object properties**: `v-for="(value, key) in stats"`
- **Number ranges**: `v-for="n in 5"` (renders `1, 2, 3, 4, 5`)
- **Multiple elements per item**: wrap them in `<template v-for="...">` so no extra wrapper DOM tag is created!

```vue
<template v-for="(val, key) in stats" :key="key">
  <dt>{{ key }}</dt>
  <dd>{{ val }}</dd>
</template>
```
=== task
In `App.vue`:
1. Inside `<ul class="stats">`, iterate over `profile` with `v-for="(value, key) in profile"` and `:key="key"`, rendering `<li>{{ key }}: {{ value }}</li>`.
2. Inside `<div class="stars">`, render 5 `<span class="star" v-for="n in 5" :key="n">{{ n }}</span>` badges using a number range.
=== hint
Use `v-for="(value, key) in profile"` on `<li>` and `v-for="n in 5"` on `<span class="star">`.
=== starter
<script setup>
const profile = {
  user: "Mina",
  rank: "Gold",
  streak: 12,
};
</script>

<template>
  <ul class="stats"></ul>
  <div class="stars"></div>
</template>
=== solution
<script setup>
const profile = {
  user: "Mina",
  rank: "Gold",
  streak: 12,
};
</script>

<template>
  <ul class="stats">
    <li v-for="(value, key) in profile" :key="key">{{ key }}: {{ value }}</li>
  </ul>
  <div class="stars">
    <span class="star" v-for="n in 5" :key="n">{{ n }}</span>
  </div>
</template>
=== tests
expr | Renders object keys and values | $$("ul.stats li").length === 3 && $text("ul.stats li:first-child") === "user: Mina" && $text("ul.stats li:last-child") === "streak: 12"
expr | Renders 5 star spans from range 1..5 | $$(".stars .star").length === 5 && $text(".stars .star:last-child") === "5"
