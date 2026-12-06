---
title: Step 3: Recipe Detail Route
kind: theory_practice
xp: 15
---
=== theory
Now let's add Vue Router so clicking a recipe opens its own `/recipes/:id` detail view!
=== task
1. In `router.js`, register `"/"` → `HomeView` and `"/recipes/:id"` → `RecipeDetail`.
2. In `components/RecipeCard.vue`, add `<router-link class="view" :to="'/recipes/' + recipe.id">View recipe</router-link>`.
3. In `views/RecipeDetail.vue`, use `useRoute()` and `useRecipes()`:
   - If `recipe` exists (`v-if="recipe"`), render `<h1>{{ recipe.title }}</h1>`, `<p class="meta">{{ recipe.category }} · {{ recipe.minutes }} min</p>`, and `<button class="fav" @click="toggleFavorite(recipe.id)">{{ isFavorite(recipe.id) ? "Saved ★" : "Save ☆" }}</button>`.
   - Otherwise (`v-else`), render `<h1>Recipe not found</h1>`.
=== hint
Notice `App.vue` keeps `<nav>` and the shared `Favorites` count visible across every route!
=== starter
==> main.js <==
import { createApp } from "vue";
import App from "./App.vue";
import { router } from "./router.js";

createApp(App).use(router).mount("#app");

==> router.js <==
import { createRouter, createWebHistory } from "vue-router";
import HomeView from "./views/HomeView.vue";
import RecipeDetail from "./views/RecipeDetail.vue";

export const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: "/", component: HomeView },
  ],
});

==> App.vue <==
<script setup>
import { useRecipes } from "./composables/useRecipes.js";
const { favorites } = useRecipes();
</script>

<template>
  <nav>
    <router-link to="/">Recipes</router-link>
    <span class="fav-count">Favorites: {{ favorites.length }}</span>
  </nav>
  <router-view />
</template>

==> views/HomeView.vue <==
<script setup>
import { ref, computed } from "vue";
import { useRecipes } from "../composables/useRecipes.js";
import RecipeCard from "../components/RecipeCard.vue";

const { recipes, toggleFavorite, isFavorite } = useRecipes();
const category = ref("all");
const filtered = computed(() =>
  category.value === "all" ? recipes.value : recipes.value.filter((r) => r.category === category.value),
);
</script>

<template>
  <h1>Sunlit Kitchen</h1>
  <div class="grid">
    <RecipeCard
      v-for="r in filtered"
      :key="r.id"
      :recipe="r"
      :favorite="isFavorite(r.id)"
      @toggleFav="toggleFavorite($event)"
    />
  </div>
</template>

==> views/RecipeDetail.vue <==
<script setup>
// Use useRoute and useRecipes
</script>

<template>
  <h1>Recipe Detail</h1>
</template>

==> components/RecipeCard.vue <==
<script setup>
defineProps({ recipe: Object, favorite: Boolean });
const emit = defineEmits(["toggleFav"]);
</script>

<template>
  <div class="card">
    <h3>{{ recipe.title }}</h3>
    <p class="meta">{{ recipe.category }} · {{ recipe.minutes }} min</p>
    <button class="fav" @click="emit('toggleFav', recipe.id)">
      {{ favorite ? "Saved ★" : "Save ☆" }}
    </button>
  </div>
</template>

==> composables/useRecipes.js <==
import { ref } from "vue";

const recipes = ref([
  { id: "1", title: "Lemon Pasta", category: "dinner", minutes: 20 },
  { id: "2", title: "Berry Oats", category: "breakfast", minutes: 10 },
  { id: "3", title: "Miso Soup", category: "dinner", minutes: 15 },
]);
const favorites = ref([]);

export function useRecipes() {
  const getRecipe = (id) => recipes.value.find((r) => r.id === id) ?? null;
  const isFavorite = (id) => favorites.value.includes(id);
  const toggleFavorite = (id) => {
    favorites.value = isFavorite(id)
      ? favorites.value.filter((x) => x !== id)
      : [...favorites.value, id];
  };
  return { recipes, favorites, getRecipe, toggleFavorite, isFavorite };
}
=== solution
==> main.js <==
import { createApp } from "vue";
import App from "./App.vue";
import { router } from "./router.js";

createApp(App).use(router).mount("#app");

==> router.js <==
import { createRouter, createWebHistory } from "vue-router";
import HomeView from "./views/HomeView.vue";
import RecipeDetail from "./views/RecipeDetail.vue";

export const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: "/", component: HomeView },
    { path: "/recipes/:id", component: RecipeDetail },
  ],
});

==> App.vue <==
<script setup>
import { useRecipes } from "./composables/useRecipes.js";
const { favorites } = useRecipes();
</script>

<template>
  <nav>
    <router-link to="/">Recipes</router-link>
    <span class="fav-count">Favorites: {{ favorites.length }}</span>
  </nav>
  <router-view />
</template>

==> views/HomeView.vue <==
<script setup>
import { ref, computed } from "vue";
import { useRecipes } from "../composables/useRecipes.js";
import RecipeCard from "../components/RecipeCard.vue";

const { recipes, toggleFavorite, isFavorite } = useRecipes();
const category = ref("all");
const filtered = computed(() =>
  category.value === "all" ? recipes.value : recipes.value.filter((r) => r.category === category.value),
);
</script>

<template>
  <h1>Sunlit Kitchen</h1>
  <div class="grid">
    <RecipeCard
      v-for="r in filtered"
      :key="r.id"
      :recipe="r"
      :favorite="isFavorite(r.id)"
      @toggleFav="toggleFavorite($event)"
    />
  </div>
</template>

==> views/RecipeDetail.vue <==
<script setup>
import { useRoute } from "vue-router";
import { useRecipes } from "../composables/useRecipes.js";

const route = useRoute();
const { getRecipe, toggleFavorite, isFavorite } = useRecipes();
const recipe = getRecipe(route.params.id);
</script>

<template>
  <div v-if="recipe">
    <h1>{{ recipe.title }}</h1>
    <p class="meta">{{ recipe.category }} · {{ recipe.minutes }} min</p>
    <button class="fav" @click="toggleFavorite(recipe.id)">
      {{ isFavorite(recipe.id) ? "Saved ★" : "Save ☆" }}
    </button>
  </div>
  <h1 v-else>Recipe not found</h1>
</template>

==> components/RecipeCard.vue <==
<script setup>
defineProps({ recipe: Object, favorite: Boolean });
const emit = defineEmits(["toggleFav"]);
</script>

<template>
  <div class="card">
    <h3>{{ recipe.title }}</h3>
    <p class="meta">{{ recipe.category }} · {{ recipe.minutes }} min</p>
    <router-link class="view" :to="'/recipes/' + recipe.id">View recipe</router-link>
    <button class="fav" @click="emit('toggleFav', recipe.id)">
      {{ favorite ? "Saved ★" : "Save ☆" }}
    </button>
  </div>
</template>

==> composables/useRecipes.js <==
import { ref } from "vue";

const recipes = ref([
  { id: "1", title: "Lemon Pasta", category: "dinner", minutes: 20 },
  { id: "2", title: "Berry Oats", category: "breakfast", minutes: 10 },
  { id: "3", title: "Miso Soup", category: "dinner", minutes: 15 },
]);
const favorites = ref([]);

export function useRecipes() {
  const getRecipe = (id) => recipes.value.find((r) => r.id === id) ?? null;
  const isFavorite = (id) => favorites.value.includes(id);
  const toggleFavorite = (id) => {
    favorites.value = isFavorite(id)
      ? favorites.value.filter((x) => x !== id)
      : [...favorites.value, id];
  };
  return { recipes, favorites, getRecipe, toggleFavorite, isFavorite };
}
=== tests
expr | Clicking View recipe opens /recipes/2 and saves favorite | (await $click("a[href='/recipes/2']"), $path() === "/recipes/2" && $text("h1") === "Berry Oats" && (await $click(".fav"), $text(".fav-count") === "Favorites: 1"))
expr | Unknown recipe id shows Recipe not found | (await $visit("/recipes/99"), $text("h1") === "Recipe not found")
