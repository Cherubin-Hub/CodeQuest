---
title: Text Interpolation
kind: theory_practice
---
=== theory
To display JavaScript values inside `<template>`, add a `<script setup>` block and use double curly braces `{{ ... }}` (called **mustache syntax**):

```vue
<script setup>
const appName = "CodeQuest";
const level = 4;
</script>

<template>
  <h1>{{ appName }}</h1>
  <p>Level {{ level + 1 }}</p>
</template>
```

Any top-level variable or function declared in `<script setup>` is automatically available inside `<template>`, and `{{ ... }}` supports any valid JavaScript expression!
=== task
In `App.vue`:
1. In `<script setup>`, declare `const planet = "Mars"` and `const distance = 225`.
2. In `<template>`, render `<h1>{{ planet }}</h1>`, `<p class="km">{{ distance }} million km</p>`, and `<p class="upper">{{ planet.toUpperCase() }}</p>`.
=== hint
Declare `const planet = "Mars";` and `const distance = 225;` inside `<script setup>`, then use `{{ planet }}`, `{{ distance }}`, and `{{ planet.toUpperCase() }}` inside `<template>`.
=== starter
<script setup>
// Declare planet and distance here
</script>

<template>
  <h1></h1>
  <p class="km"></p>
  <p class="upper"></p>
</template>
=== solution
<script setup>
const planet = "Mars";
const distance = 225;
</script>

<template>
  <h1>{{ planet }}</h1>
  <p class="km">{{ distance }} million km</p>
  <p class="upper">{{ planet.toUpperCase() }}</p>
</template>
=== tests
code | Uses <script setup> | /<script\s+setup>/
expr | Displays Mars in h1 | $text("h1") === "Mars"
expr | Displays distance and uppercased planet | $text(".km") === "225 million km" && $text(".upper") === "MARS"
