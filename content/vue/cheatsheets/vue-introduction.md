## Single-File Component (`.vue`)
```vue
<script setup>
import { ref } from "vue";

const title = ref("Hello, Vue!");
</script>

<template>
  <h1>{{ title }}</h1>
</template>

<style scoped>
h1 {
  color: #41b883;
}
</style>
```
- `<script setup>` exposes top-level variables and functions to `<template>`.
- `ref()` values unwrap automatically inside `<template>` (no `.value` needed there).
- `<style scoped>` limits styles to the current component.
