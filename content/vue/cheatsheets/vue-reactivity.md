## `reactive()`, `computed()`, `watch()`, `watchEffect()`
```js
import { ref, reactive, computed, watch, watchEffect } from "vue";

const state = reactive({ count: 1, items: [] });
const doubled = computed(() => state.count * 2);

watch(() => state.count, (next, prev) => {
  console.log("Changed from", prev, "to", next);
});

watchEffect(() => {
  console.log("Doubled is", doubled.value);
});
```
Use `.value` to read or write `ref` and `computed` inside `<script setup>`.
