---
title: Defining Props with defineProps
kind: theory_practice
---
=== theory
To pass data from a parent component into a child component, declare props in the child's `<script setup>` using **`defineProps`**:

```vue
<!-- StatCard.vue -->
<script setup>
const props = defineProps({
  title: String,
  value: { type: Number, default: 0 },
});
</script>

<template>
  <h3>{{ props.title }}</h3>
  <p>{{ props.value }}</p>
</template>
```

In the parent, pass static strings (`title="Lessons"`) or dynamic expressions with `:` (`:value="total"`).
=== task
1. In `components/StatCard.vue`, call `defineProps({ label: String, count: { type: Number, default: 0 } })` and render `<h3>{{ label }}</h3>` and `<p class="count">{{ count }}</p>`.
2. In `App.vue`, render two `<StatCard>` components:
   - One with `label="Components"` and `:count="14"`
   - One with `label="Drafts"` (letting `count` use its default `0`!)
=== hint
Props declared with `defineProps` are available directly in `<template>` (`{{ label }}`) as well as on `props.label`.
=== starter
==> App.vue <==
<script setup>
import StatCard from "./components/StatCard.vue";
</script>

<template>
  <div class="grid">
    <!-- Render two StatCard components -->
  </div>
</template>

==> components/StatCard.vue <==
<script setup>
// Declare props with defineProps
</script>

<template>
  <div class="stat">
    <h3></h3>
    <p class="count"></p>
  </div>
</template>
=== solution
==> App.vue <==
<script setup>
import StatCard from "./components/StatCard.vue";
</script>

<template>
  <div class="grid">
    <StatCard label="Components" :count="14" />
    <StatCard label="Drafts" />
  </div>
</template>

==> components/StatCard.vue <==
<script setup>
defineProps({
  label: String,
  count: { type: Number, default: 0 },
});
</script>

<template>
  <div class="stat">
    <h3>{{ label }}</h3>
    <p class="count">{{ count }}</p>
  </div>
</template>
=== tests
code | Uses defineProps with default | /defineProps\s*\(/
expr | Renders two StatCard components | $$(".stat").length === 2
expr | First shows Components 14, second defaults to Drafts 0 | $text("[data-cq-comp]:first-child h3") === "Components" && $text("[data-cq-comp]:first-child .count") === "14" && $text("[data-cq-comp]:last-child h3") === "Drafts" && $text("[data-cq-comp]:last-child .count") === "0"
