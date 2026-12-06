---
title: Recap Challenge
kind: mastery
---
=== theory
Put `createRouter`, `<router-view>`, `<router-link>`, `useRoute()`, `useRouter()`, and a 404 catch-all together in a **Docs Mini-Site**!
=== task
1. In `router.js`, configure:
   - `"/"` → `DocsHome`
   - `"/topics/:slug"` → `TopicView`
   - `"/:pathMatch(.*)*"` → `NotFound`
2. In `App.vue`, render `<nav>` with `<router-link>`s to `"/"` (`Overview`), `"/topics/reactivity"` (`Reactivity`), and `"/topics/routing"` (`Routing`), plus `<router-view />`.
3. In `views/TopicView.vue`, use `useRoute()` and `useRouter()` to look up `TOPICS[route.params.slug]`. If found, render `<h1>{{ topic.title }}</h1>` and `<p class="desc">{{ topic.desc }}</p>`; if missing, redirect to `"/not-found"` via `router.replace("/not-found")` (or render `<h1>Topic not found</h1>`). Specifically, call `router.replace("/not-found")` when missing!
4. In `views/NotFound.vue`, render `<h1>Topic not found</h1>`.
=== hint
In `TopicView.vue`, check `if (!topic) { router.replace("/not-found"); }` in `<script setup>`.
=== starter
==> main.js <==
import { createApp } from "vue";
import App from "./App.vue";
import { router } from "./router.js";

createApp(App).use(router).mount("#app");

==> router.js <==
import { createRouter, createWebHistory } from "vue-router";
import DocsHome from "./views/DocsHome.vue";
import TopicView from "./views/TopicView.vue";
import NotFound from "./views/NotFound.vue";

export const router = createRouter({
  history: createWebHistory(),
  routes: [],
});

==> App.vue <==
<template>
  <nav>
    <!-- Add router-links here -->
  </nav>
  <router-view />
</template>

==> views/DocsHome.vue <==
<template>
  <h1>Vue Docs</h1>
</template>

==> views/TopicView.vue <==
<script setup>
import { useRoute, useRouter } from "vue-router";

const TOPICS = {
  reactivity: { title: "Reactivity", desc: "Refs, reactive, and computed." },
  routing: { title: "Routing", desc: "Pages and params with Vue Router." },
};

const route = useRoute();
const router = useRouter();
const topic = TOPICS[route.params.slug] || null;
</script>

<template>
  <div v-if="topic">
    <h1>{{ topic.title }}</h1>
    <p class="desc">{{ topic.desc }}</p>
  </div>
</template>

==> views/NotFound.vue <==
<template>
  <h1>Topic not found</h1>
</template>
=== solution
==> main.js <==
import { createApp } from "vue";
import App from "./App.vue";
import { router } from "./router.js";

createApp(App).use(router).mount("#app");

==> router.js <==
import { createRouter, createWebHistory } from "vue-router";
import DocsHome from "./views/DocsHome.vue";
import TopicView from "./views/TopicView.vue";
import NotFound from "./views/NotFound.vue";

export const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: "/", component: DocsHome },
    { path: "/topics/:slug", component: TopicView },
    { path: "/:pathMatch(.*)*", component: NotFound },
  ],
});

==> App.vue <==
<template>
  <nav>
    <router-link to="/">Overview</router-link>
    <router-link to="/topics/reactivity">Reactivity</router-link>
    <router-link to="/topics/routing">Routing</router-link>
  </nav>
  <router-view />
</template>

==> views/DocsHome.vue <==
<template>
  <h1>Vue Docs</h1>
</template>

==> views/TopicView.vue <==
<script setup>
import { useRoute, useRouter } from "vue-router";

const TOPICS = {
  reactivity: { title: "Reactivity", desc: "Refs, reactive, and computed." },
  routing: { title: "Routing", desc: "Pages and params with Vue Router." },
};

const route = useRoute();
const router = useRouter();
const topic = TOPICS[route.params.slug] || null;
if (!topic) {
  router.replace("/not-found");
}
</script>

<template>
  <div v-if="topic">
    <h1>{{ topic.title }}</h1>
    <p class="desc">{{ topic.desc }}</p>
  </div>
</template>

==> views/NotFound.vue <==
<template>
  <h1>Topic not found</h1>
</template>
=== tests
expr | Home renders Vue Docs with active Overview link | $text("h1") === "Vue Docs" && $("a[href='/']")?.classList.contains("router-link-exact-active") === true
expr | Clicking Reactivity loads /topics/reactivity | (await $click("a[href='/topics/reactivity']"), $path() === "/topics/reactivity" && $text("h1") === "Reactivity" && $text(".desc") === "Refs, reactive, and computed.")
expr | Unknown topic redirects to Topic not found | (await $visit("/topics/unknown"), $text("h1") === "Topic not found")
expr | Unknown path shows Topic not found | (await $visit("/missing"), $text("h1") === "Topic not found")
