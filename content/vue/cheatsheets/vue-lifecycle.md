## Lifecycle hooks & Template Refs
```vue
<script setup>
import { ref, onMounted, onUnmounted } from "vue";

const box = ref(null);
onMounted(() => {
  box.value?.focus();
  console.log("Mounted!");
});
onUnmounted(() => {
  console.log("Cleaned up!");
});
</script>

<template>
  <input ref="box" />
</template>
```
