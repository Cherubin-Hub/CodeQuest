---
title: Step 1: Shared Recipe Store
kind: theory_practice
xp: 15
---
=== theory
Welcome to your second Vue project! Over four steps you'll build **Sunlit Kitchen**, a multi-page recipe box:

1. A shared `useRecipes()` composable holding recipes and favorites
2. A reusable `<RecipeCard>` component and category filter
3. A dynamic `/recipes/:id` detail route
4. A validated form to add new recipes and track favorites

Let's start with Step 1: building `useRecipes()` and listing all recipes in `HomeView.vue`.
=== task
1. In `composables/useRecipes.js`, complete `useRecipes()` using module-level `recipes = ref([...])` and `favorites = ref([])`, returning `{ recipes, favorites, getRecipe, toggleFavorite, isFavorite }`.
2. In `App.vue`, inject `useRecipes()`, render `<h1>Sunlit Kitchen</h1>` and `<ul class="recipes">` listing `<li>{{ r.title }} ({{ r.minutes }} min)</li>` for each recipe.
=== hint
Keep `recipes` and `favorites` at the top of `composables/useRecipes.js` so later views share the exact same state!
=== starter
==> App.vue <==
<script setup>
import { useRecipes } from "./composables/useRecipes.js";

const { recipes } = useRecipes();
</script>

<template>
  <h1>Sunlit Kitchen</h1>
  <ul class="recipes">
    <!-- List recipes here -->
  </ul>
</template>

==> composables/useRecipes.js <==
import { ref } from "vue";

const recipes = ref([
  { id: "1", title: "Lemon Pasta", category: "dinner", minutes: 20 },
  { id: "2", title: "Berry Oats", category: "breakfast", minutes: 10 },
  { id: "3", title: "Miso Soup", category: "dinner", minutes: 15 },
]);

export function useRecipes() {
  return { recipes };
}
=== solution
==> App.vue <==
<script setup>
import { useRecipes } from "./composables/useRecipes.js";

const { recipes } = useRecipes();
</script>

<template>
  <h1>Sunlit Kitchen</h1>
  <ul class="recipes">
    <li v-for="r in recipes" :key="r.id">{{ r.title }} ({{ r.minutes }} min)</li>
  </ul>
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
expr | Renders Sunlit Kitchen heading | $text("h1") === "Sunlit Kitchen"
expr | Lists all 3 recipes from useRecipes | $$("ul.recipes li").length === 3 && $text("li:first-child") === "Lemon Pasta (20 min)" && $text("li:last-child") === "Miso Soup (15 min)"
