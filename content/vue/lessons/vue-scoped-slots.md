---
title: Scoped Slots
kind: theory_practice
---
=== theory
Sometimes the **child** owns the data (for instance, looping over a list) while the **parent** wants to control how each item renders.

Pass data back to the parent's slot template using props on `<slot>` (called a **scoped slot**):

```vue
<!-- DataList.vue -->
<template>
  <ul>
    <li v-for="item in items" :key="item.id">
      <slot :item="item"></slot>
    </li>
  </ul>
</template>
```

The parent reads those slot props using `#default="{ item }"`:

```vue
<DataList :items="users">
  <template #default="{ item }">
    <strong>{{ item.name }}</strong>
  </template>
</DataList>
```
=== task
1. In `components/ItemList.vue`, loop over `items` (`defineProps({ items: Array })`) and render `<slot :item="item"></slot>` inside each `<li>`.
2. In `App.vue`, pass `:items="tools"` to `<ItemList>` and use `<template #default="{ item }">` to render `<span class="name">{{ item.name }}</span> — <span class="cat">{{ item.category }}</span>`.
=== hint
Remember `:item="item"` goes on `<slot :item="item"></slot>` inside `ItemList.vue`, and `<template #default="{ item }">` goes inside `<ItemList>` in `App.vue`.
=== starter
==> App.vue <==
<script setup>
import ItemList from "./components/ItemList.vue";

const tools = [
  { id: 1, name: "Vite", category: "Bundler" },
  { id: 2, name: "Vitest", category: "Testing" },
];
</script>

<template>
  <ItemList :items="tools">
    <!-- Add #default="{ item }" template here -->
  </ItemList>
</template>

==> components/ItemList.vue <==
<script setup>
defineProps({ items: Array });
</script>

<template>
  <ul class="list">
    <li v-for="item in items" :key="item.id">
      <!-- Add scoped <slot> here -->
    </li>
  </ul>
</template>
=== solution
==> App.vue <==
<script setup>
import ItemList from "./components/ItemList.vue";

const tools = [
  { id: 1, name: "Vite", category: "Bundler" },
  { id: 2, name: "Vitest", category: "Testing" },
];
</script>

<template>
  <ItemList :items="tools">
    <template #default="{ item }">
      <span class="name">{{ item.name }}</span> — <span class="cat">{{ item.category }}</span>
    </template>
  </ItemList>
</template>

==> components/ItemList.vue <==
<script setup>
defineProps({ items: Array });
</script>

<template>
  <ul class="list">
    <li v-for="item in items" :key="item.id">
      <slot :item="item"></slot>
    </li>
  </ul>
</template>
=== tests
code | Uses scoped slot #default | /#default\s*=\s*["']\{\s*item\s*\}["']/
expr | Renders customized items using child data | $$("ul.list li").length === 2 && $text("li:first-child .name") === "Vite" && $text("li:first-child .cat") === "Bundler" && $text("li:last-child .name") === "Vitest"
