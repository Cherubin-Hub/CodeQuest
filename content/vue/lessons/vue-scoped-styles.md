---
title: Scoped Styles
kind: theory_practice
---
=== theory
A `.vue` file can also include a `<style>` block right below `<template>`. Adding the **`scoped`** attribute ensures those CSS rules apply **only** to elements in that component:

```vue
<style scoped>
.card {
  border: 2px solid #41b883;
  padding: 16px;
}
</style>
```

Scoped styles keep components independent so styling a `.title` in one component never accidentally breaks `.title` somewhere else.
=== task
In `App.vue`:
1. Keep `<div class="card"><h2>{{ heading }}</h2></div>`.
2. Add a `<style scoped>` block that sets `.card` to `border: 2px solid #41b883;` and `padding: 16px;`, and sets `h2` to `color: #35495e;`.
=== hint
Write `<style scoped>` at the bottom of `App.vue` with CSS rules for `.card` and `h2`.
=== starter
<script setup>
const heading = "Vue Card";
</script>

<template>
  <div class="card">
    <h2>{{ heading }}</h2>
  </div>
</template>
=== solution
<script setup>
const heading = "Vue Card";
</script>

<template>
  <div class="card">
    <h2>{{ heading }}</h2>
  </div>
</template>

<style scoped>
.card {
  border: 2px solid #41b883;
  padding: 16px;
}

h2 {
  color: #35495e;
}
</style>
=== tests
code | Uses <style scoped> | /<style\s+scoped>/
code | Styles .card border and h2 color | /\.card\s*\{[^}]*#41b883[\s\S]*h2\s*\{[^}]*#35495e/is
expr | Renders the card heading | $text("h2") === "Vue Card"
