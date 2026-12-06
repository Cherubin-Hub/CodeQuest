## Vue Router setup
```js
import { createRouter, createWebHistory } from "vue-router";

export const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: "/", component: HomeView },
    { path: "/items/:id", component: ItemView },
    { path: "/:pathMatch(.*)*", component: NotFoundView },
  ],
});
```
In `main.js`: `createApp(App).use(router).mount("#app")`.
In components: `<router-link to="/items/1">`, `<router-view />`, `useRoute()`, and `useRouter()`.
