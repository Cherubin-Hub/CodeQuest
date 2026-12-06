---
title: Navigation with router-link
kind: theory_practice
---
=== theory
Use **`<router-link to="/...">`** instead of plain `<a>` tags so Vue Router swaps views instantly without reloading the page:

```vue
<nav>
  <router-link to="/">Home</router-link>
  <router-link to="/pricing">Pricing</router-link>
</nav>
```

Vue Router automatically adds `.router-link-active` and `.router-link-exact-active` classes to matching links!
=== task
In `App.vue`, replace the two plain `<a>` tags inside `<nav>` with `<router-link>` elements pointing to `"/"` (class `nav-home`, text `Home`) and `"/pricing"` (class `nav-pricing`, text `Pricing`).
=== hint
Write `<router-link class="nav-home" to="/">Home</router-link>` and `<router-link class="nav-pricing" to="/pricing">Pricing</router-link>`.
=== starter
==> main.js <==
import { createApp } from "vue";
import App from "./App.vue";
import { router } from "./router.js";

createApp(App).use(router).mount("#app");

==> router.js <==
import { createRouter, createWebHistory } from "vue-router";
import HomeView from "./views/HomeView.vue";
import PricingView from "./views/PricingView.vue";

export const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: "/", component: HomeView },
    { path: "/pricing", component: PricingView },
  ],
});

==> App.vue <==
<template>
  <nav>
    <a class="nav-home">Home</a>
    <a class="nav-pricing">Pricing</a>
  </nav>
  <router-view />
</template>

==> views/HomeView.vue <==
<template>
  <h1>Welcome</h1>
</template>

==> views/PricingView.vue <==
<template>
  <h1>Pricing Plans</h1>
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
import PricingView from "./views/PricingView.vue";

export const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: "/", component: HomeView },
    { path: "/pricing", component: PricingView },
  ],
});

==> App.vue <==
<template>
  <nav>
    <router-link class="nav-home" to="/">Home</router-link>
    <router-link class="nav-pricing" to="/pricing">Pricing</router-link>
  </nav>
  <router-view />
</template>

==> views/HomeView.vue <==
<template>
  <h1>Welcome</h1>
</template>

==> views/PricingView.vue <==
<template>
  <h1>Pricing Plans</h1>
</template>
=== tests
code | Uses <router-link> | /<router-link/i
expr | Home link starts exact-active | $(".nav-home")?.classList.contains("router-link-exact-active") === true
expr | Clicking Pricing switches route and active classes | (await $click(".nav-pricing"), $path() === "/pricing" && $text("h1") === "Pricing Plans" && $(".nav-pricing")?.classList.contains("router-link-exact-active") === true && $(".nav-home")?.classList.contains("router-link-exact-active") === false)
