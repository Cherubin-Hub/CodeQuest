---
title: Importing Child Components
kind: theory_practice
---
=== theory
With `<script setup>`, using another `.vue` component takes just one step: **import it**, and it becomes available in `<template>` right away!

```vue
<script setup>
import StatusBadge from "./components/StatusBadge.vue";
</script>

<template>
  <StatusBadge />
</template>
```

You can write `<StatusBadge />` in PascalCase or `<status-badge />` in kebab-case — Vue recognizes both automatically.
=== task
1. In `components/Badge.vue`, render `<span class="badge">Vue 3</span>`.
2. In `App.vue`, import `Badge` from `"./components/Badge.vue"` inside `<script setup>` and render `<Badge />` below the `<h1>`.
=== hint
Import with `import Badge from "./components/Badge.vue";` inside `<script setup>`, then place `<Badge />` in `<template>`.
=== starter
==> App.vue <==
<script setup>
// Import Badge here
</script>

<template>
  <h1>Framework</h1>
  <!-- Render <Badge /> here -->
</template>

==> components/Badge.vue <==
<template>
  <span class="badge"></span>
</template>
=== solution
==> App.vue <==
<script setup>
import Badge from "./components/Badge.vue";
</script>

<template>
  <h1>Framework</h1>
  <Badge />
</template>

==> components/Badge.vue <==
<template>
  <span class="badge">Vue 3</span>
</template>
=== tests
code | Imports Badge.vue in App.vue | /import\s+Badge\s+from\s+["']\.\/components\/Badge\.vue["']/
expr | Renders Vue 3 inside the child badge | $text(".badge") === "Vue 3"
expr | Renders heading and child component | $text("h1") === "Framework" && $("[data-cq-comp]") !== null
