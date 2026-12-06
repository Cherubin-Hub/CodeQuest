---
title: Step 4: Add Recipe Route and Form
kind: theory_practice
xp: 20
---
=== theory
Let's complete **Sunlit Kitchen** by adding a `/new` route where cooks can submit a new recipe and automatically jump back to `/` with `router.push("/")`!
=== task
1. In `composables/useRecipes.js`, add `addRecipe({ title, category, minutes })` appending `{ id: String(recipes.value.length + 1), title, category, minutes }` to `recipes.value`.
2. In `router.js`, add `{ path: "/new", component: NewRecipe }`.
3. In `App.vue`, add `<router-link to="/new">Add recipe</router-link>` to `<nav>`.
4. In `views/NewRecipe.vue`:
   - Keep `title = ref("")`, `category = ref("dinner")`, `minutes = ref(15)`, and `canSave = computed(() => title.value.length >= 2 && minutes.value > 0)`.
   - Bind `v-model.trim="title"`, `v-model="category"`, `v-model.number="minutes"`, and `<button type="submit" :disabled="!canSave">Save recipe</button>`.
   - On `@submit.prevent="save"`, call `addRecipe({ title: title.value, category: category.value, minutes: minutes.value })` and `router.push("/")`.
=== hint
Remember `useRouter().push("/")` navigates back to the catalog right after `addRecipe(...)`!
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
import NewRecipe from "./views/NewRecipe.vue";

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
    <!-- Add /new link -->
    <span class="fav-count">Favorites: {{ favorites.length }}</span>
  </nav>
  <router-view />
</template>

==> views/HomeView.vue <==
<script setup>
import { useRecipes } from "../composables/useRecipes.js";
import RecipeCard from "../components/RecipeCard.vue";

const { recipes, toggleFavorite, isFavorite } = useRecipes();
</script>

<template>
  <h1>Sunlit Kitchen</h1>
  <div class="grid">
    <RecipeCard
      v-for="r in recipes"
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

==> views/NewRecipe.vue <==
<script setup>
import { ref } from "vue";

const title = ref("");
const category = ref("dinner");
const minutes = ref(15);
</script>

<template>
  <h1>Add a Recipe</h1>
  <form>
    <input name="title" type="text" placeholder="Title" />
    <select name="category">
      <option value="breakfast">Breakfast</option>
      <option value="dinner">Dinner</option>
    </select>
    <input name="minutes" type="number" />
    <button type="submit">Save recipe</button>
  </form>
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
import NewRecipe from "./views/NewRecipe.vue";

export const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: "/", component: HomeView },
    { path: "/recipes/:id", component: RecipeDetail },
    { path: "/new", component: NewRecipe },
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
    <router-link to="/new">Add recipe</router-link>
    <span class="fav-count">Favorites: {{ favorites.length }}</span>
  </nav>
  <router-view />
</template>

==> views/HomeView.vue <==
<script setup>
import { useRecipes } from "../composables/useRecipes.js";
import RecipeCard from "../components/RecipeCard.vue";

const { recipes, toggleFavorite, isFavorite } = useRecipes();
</script>

<template>
  <h1>Sunlit Kitchen</h1>
  <div class="grid">
    <RecipeCard
      v-for="r in recipes"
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

==> views/NewRecipe.vue <==
<script setup>
import { ref, computed } from "vue";
import { useRouter } from "vue-router";
import { useRecipes } from "../composables/useRecipes.js";

const router = useRouter();
const { addRecipe } = useRecipes();

const title = ref("");
const category = ref("dinner");
const minutes = ref(15);
const canSave = computed(() => title.value.length >= 2 && minutes.value > 0);

function save() {
  if (!canSave.value) return;
  addRecipe({ title: title.value, category: category.value, minutes: minutes.value });
  router.push("/");
}
</script>

<template>
  <h1>Add a Recipe</h1>
  <form @submit.prevent="save">
    <input name="title" type="text" v-model.trim="title" placeholder="Title" />
    <select name="category" v-model="category">
      <option value="breakfast">Breakfast</option>
      <option value="dinner">Dinner</option>
    </select>
    <input name="minutes" type="number" v-model.number="minutes" />
    <button type="submit" :disabled="!canSave">Save recipe</button>
  </form>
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
  const addRecipe = ({ title, category, minutes }) => {
    recipes.value.push({ id: String(recipes.value.length + 1), title, category, minutes });
  };
  return { recipes, favorites, getRecipe, toggleFavorite, isFavorite, addRecipe };
}
=== tests
expr | Submitting /new adds recipe and redirects to / | (await $click("a[href='/new']"), $path() === "/new" && $("button[type=submit]")?.disabled === true && (await $type("input[name=title]", "Avocado Toast"), await $type("select[name=category]", "breakfast"), await $type("input[name=minutes]", "8"), await $submit("form"), $path() === "/" && $$(".card").length === 4 && $$(".card h3")[3]?.textContent?.trim() === "Avocado Toast"))
expr | Newly added recipe opens at /recipes/4 | (await $click("a[href='/new']"), await $type("input[name=title]", "Avocado Toast"), await $type("select[name=category]", "breakfast"), await $type("input[name=minutes]", "8"), await $submit("form"), await $click("a[href='/recipes/4']"), $text("h1") === "Avocado Toast" && $text(".meta") === "breakfast · 8 min")
