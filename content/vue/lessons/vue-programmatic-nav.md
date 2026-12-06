---
title: Programmatic Navigation and 404 Catch-All
kind: theory_practice
---
=== theory
To navigate from JavaScript — after saving a form or clicking a button — call **`useRouter()`**:

```vue
<script setup>
import { useRouter } from "vue-router";

const router = useRouter();
function goHome() {
  router.push("/");
}
</script>
```

And to show a friendly 404 page for unknown URLs, put a catch-all route at the end of `routes`:

```js
{ path: "/:pathMatch(.*)*", component: NotFoundView }
```
=== task
1. In `router.js`, add `{ path: "/:pathMatch(.*)*", component: NotFoundView }` at the end of `routes`.
2. In `views/NotFoundView.vue`, import `useRouter` from `"vue-router"`, render `<h1>404: Page not found</h1>`, and wire `<button @click="router.push('/')">Back home</button>`.
=== hint
Put the `/:pathMatch(.*)*` route last in `routes` so it only matches URLs that didn't match `/`!
=== starter
==> main.js <==
import { createApp } from "vue";
import App from "./App.vue";
import { router } from "./router.js";

createApp(App).use(router).mount("#app");

==> router.js <==
import { createRouter, createWebHistory } from "vue-router";
import HomeView from "./views/HomeView.vue";
import NotFoundView from "./views/NotFoundView.vue";

export const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: "/", component: HomeView },
  ],
});

==> App.vue <==
<template>
  <router-view />
</template>

==> views/HomeView.vue <==
<template>
  <h1>Home</h1>
</template>

==> views/NotFoundView.vue <==
<script setup>
// Use useRouter()
</script>

<template>
  <h1>404: Page not found</h1>
  <button>Back home</button>
</template>
=== solution
==> main.js <==
import { createApp } from "vue";
import App from "./App.vue";
import { router } from "./router.js";

createApp(App).use(router).mount("#app");

==> router.js <==
import { createRouter, createWebHistory } from "vue-router";
import HomeView from "./views/HomeView.vue";
import NotFoundView from "./views/NotFoundView.vue";

export const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: "/", component: HomeView },
    { path: "/:pathMatch(.*)*", component: NotFoundView },
  ],
});

==> App.vue <==
<template>
  <router-view />
</template>

==> views/HomeView.vue <==
<template>
  <h1>Home</h1>
</template>

==> views/NotFoundView.vue <==
<script setup>
import { useRouter } from "vue-router";

const router = useRouter();
</script>

<template>
  <h1>404: Page not found</h1>
  <button @click="router.push('/')">Back home</button>
</template>
=== tests
code | Uses catch-all route | /:pathMatch\(\.\*\)\*/
code | Uses useRouter().push | /useRouter[\s\S]*router\.push/
expr | Unknown URL renders NotFoundView | (await $visit("/nope"), $text("h1") === "404: Page not found")
expr | Clicking Back home returns to / | (await $visit("/nope"), await $click("button"), $path() === "/" && $text("h1") === "Home")
