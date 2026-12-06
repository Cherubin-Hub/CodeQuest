---
title: Setting Up Vue Router
kind: theory_practice
---
=== theory
To give a Vue app multiple pages and URLs, use **`vue-router`**:

1. Create a router in `router.js` with `createRouter({ history: createWebHistory(), routes })`.
2. Install it in `main.js` with `createApp(App).use(router).mount("#app")`.
3. Place `<router-view />` inside `App.vue` where the active page component should render!

```js
// router.js
import { createRouter, createWebHistory } from "vue-router";
import HomeView from "./views/HomeView.vue";
import AboutView from "./views/AboutView.vue";

export const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: "/", component: HomeView },
    { path: "/about", component: AboutView },
  ],
});
```
=== task
1. In `router.js`, register `{ path: "/", component: HomeView }` and `{ path: "/about", component: AboutView }` inside `createRouter(...)`.
2. In `main.js`, call `.use(router)` before `.mount("#app")`.
3. In `App.vue`, add `<router-view />` below `<header>`.
=== hint
Chain `createApp(App).use(router).mount("#app");` in `main.js` and add `<router-view />` in `App.vue`.
=== starter
==> main.js <==
import { createApp } from "vue";
import App from "./App.vue";

createApp(App).mount("#app");

==> router.js <==
import { createRouter, createWebHistory } from "vue-router";
import HomeView from "./views/HomeView.vue";
import AboutView from "./views/AboutView.vue";

export const router = createRouter({
  history: createWebHistory(),
  routes: [],
});

==> App.vue <==
<template>
  <header><strong>VueSite</strong></header>
  <!-- Add <router-view /> here -->
</template>

==> views/HomeView.vue <==
<template>
  <h1>Home View</h1>
</template>

==> views/AboutView.vue <==
<template>
  <h1>About View</h1>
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
import AboutView from "./views/AboutView.vue";

export const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: "/", component: HomeView },
    { path: "/about", component: AboutView },
  ],
});

==> App.vue <==
<template>
  <header><strong>VueSite</strong></header>
  <router-view />
</template>

==> views/HomeView.vue <==
<template>
  <h1>Home View</h1>
</template>

==> views/AboutView.vue <==
<template>
  <h1>About View</h1>
</template>
=== tests
code | Installs router with .use(router) | /\.use\s*\(\s*router\s*\)/
code | Uses <router-view> in App.vue | /<router-view/i
expr | Home renders at / | $path() === "/" && $text("h1") === "Home View"
expr | Visiting /about renders About View | (await $visit("/about"), $path() === "/about" && $text("h1") === "About View")
