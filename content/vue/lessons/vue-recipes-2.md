---
title: Step 2: Recipe Card and Filter
kind: theory_practice
xp: 15
---
=== theory
Let's move each recipe into a reusable `<RecipeCard>` component with `defineProps` and `defineEmits`, and add a category filter + favorite counter!
=== task
1. In `components/RecipeCard.vue`:
   - Accept `recipe: Object` and `favorite: Boolean` via `defineProps`.
   - Declare `const emit = defineEmits(["toggleFav"])`.
   - Render `<h3>{{ recipe.title }}</h3>`, `<p class="meta">{{ recipe.category }} · {{ recipe.minutes }} min</p>`, and `<button class="fav" @click="emit('toggleFav', recipe.id)">{{ favorite ? "Saved ★" : "Save ☆" }}</button>`.
2. In `App.vue`:
   - Add `category = ref("all")` and `filtered = computed(...)` filtering `recipes.value` by `category.value` when not `"all"`.
   - Render `<p class="fav-count">Favorites: {{ favorites.length }}</p>`, filter buttons `.f-all`, `.f-breakfast`, `.f-dinner`, and `<RecipeCard v-for="r in filtered" :key="r.id" :recipe="r" :favorite="isFavorite(r.id)" @toggleFav="toggleFavorite($event)" />`.
=== hint
Notice `@toggleFav="toggleFavorite($event)"` wires the card's emitted `recipe.id` straight into `useRecipes().toggleFavorite`.
=== starter
==> App.vue <==
<script setup>
import { ref, computed } from "vue";
import { useRecipes } from "./composables/useRecipes.js";
import RecipeCard from "./components/RecipeCard.vue";

const { recipes, favorites, toggleFavorite, isFavorite } = useRecipes();
const category = ref("all");
</script>

<template>
  <h1>Sunlit Kitchen</h1>
  <p class="fav-count">Favorites: {{ favorites.length }}</p>
  <button class="f-all" @click="category = 'all'">All</button>
  <button class="f-breakfast" @click="category = 'breakfast'">Breakfast</button>
  <button class="f-dinner" @click="category = 'dinner'">Dinner</button>
  <div class="grid">
    <!-- Render RecipeCard components -->
  </div>
</template>

==> components/RecipeCard.vue <==
<script setup>
defineProps({ recipe: Object, favorite: Boolean });
</script>

<template>
  <div class="card">
    <h3>{{ recipe.title }}</h3>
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
==> App.vue <==
<script setup>
import { ref, computed } from "vue";
import { useRecipes } from "./composables/useRecipes.js";
import RecipeCard from "./components/RecipeCard.vue";

const { recipes, favorites, toggleFavorite, isFavorite } = useRecipes();
const category = ref("all");
const filtered = computed(() =>
  category.value === "all" ? recipes.value : recipes.value.filter((r) => r.category === category.value),
);
</script>

<template>
  <h1>Sunlit Kitchen</h1>
  <p class="fav-count">Favorites: {{ favorites.length }}</p>
  <button class="f-all" @click="category = 'all'">All</button>
  <button class="f-breakfast" @click="category = 'breakfast'">Breakfast</button>
  <button class="f-dinner" @click="category = 'dinner'">Dinner</button>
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
=== tests
expr | Renders 3 recipe cards and Favorites: 0 | $$(".card").length === 3 && $text(".fav-count") === "Favorites: 0"
expr | Filtering Breakfast shows Berry Oats | (await $click(".f-breakfast"), $$(".card").length === 1 && $text(".card h3") === "Berry Oats")
expr | Clicking Save updates card button and Favorites count | (await $click(".card .fav"), $text(".fav-count") === "Favorites: 1" && $text(".card .fav") === "Saved ★")
