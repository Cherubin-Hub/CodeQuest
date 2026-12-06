---
title: Dynamic Route Parameters
kind: theory_practice
---
=== theory
Dynamic route segments start with a colon (`:id`):

```js
{ path: "/projects/:id", component: ProjectDetail }
```

Link to them using `:to="'/projects/' + item.id"`, and inside the detail component read the parameter with **`useRoute()`**:

```vue
<script setup>
import { useRoute } from "vue-router";

const route = useRoute();
const id = route.params.id;
</script>
```
=== task
1. In `router.js`, add `{ path: "/items/:id", component: ItemDetail }`.
2. In `views/ItemList.vue`, link each item with `<router-link :to="'/items/' + item.id">{{ item.name }}</router-link>`.
3. In `views/ItemDetail.vue`, import `useRoute` from `"vue-router"`, read `route.params.id`, and render `<h1>Item #{{ route.params.id }}</h1>`.
=== hint
Use `:to="'/items/' + item.id"` (with the colon `:to`) so Vue evaluates the JavaScript expression!
=== starter
==> main.js <==
import { createApp } from "vue";
import App from "./App.vue";
import { router } from "./router.js";

createApp(App).use(router).mount("#app");

==> router.js <==
import { createRouter, createWebHistory } from "vue-router";
import ItemList from "./views/ItemList.vue";
import ItemDetail from "./views/ItemDetail.vue";

export const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: "/", component: ItemList },
  ],
});

==> App.vue <==
<template>
  <router-view />
</template>

==> views/ItemList.vue <==
<script setup>
const items = [
  { id: "10", name: "Backpack" },
  { id: "20", name: "Flashlight" },
];
</script>

<template>
  <h1>Gear</h1>
  <ul>
    <!-- Link each item with <router-link> -->
  </ul>
</template>

==> views/ItemDetail.vue <==
<script setup>
// Use useRoute()
</script>

<template>
  <h1>Item #</h1>
</template>
=== solution
==> main.js <==
import { createApp } from "vue";
import App from "./App.vue";
import { router } from "./router.js";

createApp(App).use(router).mount("#app");

==> router.js <==
import { createRouter, createWebHistory } from "vue-router";
import ItemList from "./views/ItemList.vue";
import ItemDetail from "./views/ItemDetail.vue";

export const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: "/", component: ItemList },
    { path: "/items/:id", component: ItemDetail },
  ],
});

==> App.vue <==
<template>
  <router-view />
</template>

==> views/ItemList.vue <==
<script setup>
const items = [
  { id: "10", name: "Backpack" },
  { id: "20", name: "Flashlight" },
];
</script>

<template>
  <h1>Gear</h1>
  <ul>
    <li v-for="item in items" :key="item.id">
      <router-link :to="'/items/' + item.id">{{ item.name }}</router-link>
    </li>
  </ul>
</template>

==> views/ItemDetail.vue <==
<script setup>
import { useRoute } from "vue-router";

const route = useRoute();
</script>

<template>
  <h1>Item #{{ route.params.id }}</h1>
</template>
=== tests
expr | Home lists 2 item links | $$("ul li a").length === 2 && $text("li:first-child a") === "Backpack"
expr | Clicking Flashlight opens /items/20 and shows Item #20 | (await $click("a[href='/items/20']"), $path() === "/items/20" && $text("h1") === "Item #20")
expr | Visiting /items/10 shows Item #10 | (await $visit("/items/10"), $text("h1") === "Item #10")
