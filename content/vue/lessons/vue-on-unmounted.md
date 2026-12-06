---
title: Cleaning Up with onUnmounted
kind: theory_practice
---
=== theory
When a component is removed from the DOM (for example when `v-if` becomes `false`), Vue runs **`onUnmounted()`** so you can clean up timers, listeners, or connections:

```js
import { onMounted, onUnmounted } from "vue";

onMounted(() => console.log("Connected"));
onUnmounted(() => console.log("Disconnected"));
```
=== task
1. In `components/LiveFeed.vue`, register `onMounted(() => console.log("Feed started"))` and `onUnmounted(() => console.log("Feed stopped"))`.
2. In `App.vue`, toggle `<LiveFeed v-if="active" />` with `<button @click="active = !active">Toggle</button>`.
=== hint
Import both `onMounted` and `onUnmounted` from `"vue"` inside `components/LiveFeed.vue`.
=== starter
==> App.vue <==
<script setup>
import { ref } from "vue";
import LiveFeed from "./components/LiveFeed.vue";

const active = ref(true);
</script>

<template>
  <button @click="active = !active">Toggle</button>
  <LiveFeed v-if="active" />
</template>

==> components/LiveFeed.vue <==
<script setup>
import { onMounted } from "vue";

onMounted(() => {
  console.log("Feed started");
});
</script>

<template>
  <p class="feed">Streaming live updates...</p>
</template>
=== solution
==> App.vue <==
<script setup>
import { ref } from "vue";
import LiveFeed from "./components/LiveFeed.vue";

const active = ref(true);
</script>

<template>
  <button @click="active = !active">Toggle</button>
  <LiveFeed v-if="active" />
</template>

==> components/LiveFeed.vue <==
<script setup>
import { onMounted, onUnmounted } from "vue";

onMounted(() => {
  console.log("Feed started");
});

onUnmounted(() => {
  console.log("Feed stopped");
});
</script>

<template>
  <p class="feed">Streaming live updates...</p>
</template>
=== tests
output | Logs Feed started on mount | Feed started
expr | Toggling off unmounts LiveFeed and logs Feed stopped | (await $click("button"), $(".feed") === null && $logs().includes("Feed stopped"))
code | Uses onUnmounted() | /onUnmounted\s*\(/
