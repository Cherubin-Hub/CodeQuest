---
title: Final Project: Workshop Hub
kind: project
xp: 100
gems: 25
---
=== theory
For your **Vue Beginner Capstone**, build **Workshop Hub** — a multi-view SPA uniting:
- Multi-route navigation via `vue-router` (`main.js`, `router.js`, `<router-view />`, `<router-link>`)
- A shared `useWorkshops()` composable managing workshops, registrations, and attendee records
- Reusable `WorkshopCard.vue` with `defineProps`, `defineEmits`, and `<router-link>`
- A dynamic `/workshops/:id` detail page with `useRoute()` and a validated registration form (`v-model.trim` + `computed`)
- A `/registrations` view listing everything you've signed up for
=== task
Complete the **Workshop Hub** app across its files:
1. In `composables/useWorkshops.js`:
   - Export `useWorkshops()` returning `workshops`, `registeredIds`, `registrations`, `getWorkshop(id)`, `isRegistered(id)`, `toggleRegistration(id)`, and `registerAttendee(id, attendee)` (which adds `id` to `registeredIds` if missing and records `{ workshopId: id, ...attendee }`).
2. In `components/WorkshopCard.vue`:
   - Define props `workshop: Object`, `registered: Boolean`, and emit `toggle`.
   - Render `workshop.title`, track & seats meta, `<router-link class="details" :to="'/workshops/' + workshop.id">Details</router-link>`, and `<button class="reg-btn" @click="emit('toggle', workshop.id)">{{ registered ? "Registered ✓" : "Quick Save" }}</button>`.
3. In `router.js`:
   - Wire `/` → `CatalogView`, `/workshops/:id` → `WorkshopDetail`, and `/registrations` → `RegistrationsView`.
4. In `views/CatalogView.vue`:
   - Add track filter (`track = ref("all")`), search query (`query = ref("")`), and `filtered = computed(...)` matching both.
   - Render `<WorkshopCard>` for every item in `filtered`.
5. In `views/WorkshopDetail.vue`:
   - Look up `workshop` with `useRoute().params.id`.
   - Build a validated registration form with `name = ref("")`, `email = ref("")`, `canSubmit = computed(() => name.value.length >= 2 && email.value.includes("@"))`, disabling `<button type="submit">` when `!canSubmit`, calling `registerAttendee(...)` on `@submit.prevent="submitForm"`, and rendering `<p class="confirmation" v-if="confirmed">Confirmed for {{ confirmed }}!</p>`.
6. In `views/RegistrationsView.vue`:
   - List registered workshops (`registeredWorkshops = computed(...)`) or render `<p class="empty">No registrations yet.</p>` when empty.
=== hint
Notice `<p class="reg-count">` in `App.vue` reads `registeredIds.length` directly from `useWorkshops()`, so toggling on `/` or submitting in `/workshops/:id` updates the header counter automatically!
=== starter
==> main.js <==
import { createApp } from "vue";
import App from "./App.vue";
import { router } from "./router.js";

createApp(App).use(router).mount("#app");

==> router.js <==
import { createRouter, createWebHistory } from "vue-router";
import CatalogView from "./views/CatalogView.vue";
import WorkshopDetail from "./views/WorkshopDetail.vue";
import RegistrationsView from "./views/RegistrationsView.vue";

export const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: "/", component: CatalogView },
    // Add /workshops/:id and /registrations routes
  ],
});

==> App.vue <==
<script setup>
import { useWorkshops } from "./composables/useWorkshops.js";

const { registeredIds } = useWorkshops();
</script>

<template>
  <header>
    <nav>
      <router-link to="/">Workshops</router-link>
      <router-link to="/registrations">My Schedule</router-link>
      <span class="reg-count">Registered: {{ registeredIds.length }}</span>
    </nav>
  </header>
  <router-view />
</template>

==> composables/useWorkshops.js <==
import { ref } from "vue";

const workshops = ref([
  { id: "1", title: "Reactivity Deep Dive", track: "core", seats: 18, summary: "Master ref, reactive, computed, and watch." },
  { id: "2", title: "Composable Patterns", track: "architecture", seats: 12, summary: "Extract clean reusable state across views." },
  { id: "3", title: "Vue Router Lab", track: "core", seats: 20, summary: "Build multi-view SPAs with dynamic routes." },
]);
const registeredIds = ref([]);
const registrations = ref([]);

export function useWorkshops() {
  const getWorkshop = (id) => workshops.value.find((w) => w.id === id) ?? null;
  const isRegistered = (id) => registeredIds.value.includes(id);
  const toggleRegistration = (id) => {
    // Toggle id in registeredIds
  };
  const registerAttendee = (id, attendee) => {
    // Save attendee record and ensure id is in registeredIds
  };
  return { workshops, registeredIds, registrations, getWorkshop, isRegistered, toggleRegistration, registerAttendee };
}

==> components/WorkshopCard.vue <==
<script setup>
defineProps({ workshop: Object, registered: Boolean });
</script>

<template>
  <article class="card">
    <h3>{{ workshop.title }}</h3>
    <p class="meta">{{ workshop.track }} · {{ workshop.seats }} seats</p>
  </article>
</template>

==> views/CatalogView.vue <==
<script setup>
import { ref, computed } from "vue";
import { useWorkshops } from "../composables/useWorkshops.js";
import WorkshopCard from "../components/WorkshopCard.vue";

const { workshops, isRegistered, toggleRegistration } = useWorkshops();
const track = ref("all");
const query = ref("");
const filtered = computed(() => workshops.value);
</script>

<template>
  <h1>Workshop Hub</h1>
  <div class="filters">
    <input class="search" type="text" v-model.trim="query" placeholder="Search workshops..." />
    <button class="f-all" @click="track = 'all'">All</button>
    <button class="f-core" @click="track = 'core'">Core</button>
    <button class="f-arch" @click="track = 'architecture'">Architecture</button>
  </div>
  <div class="grid">
    <WorkshopCard
      v-for="w in filtered"
      :key="w.id"
      :workshop="w"
      :registered="isRegistered(w.id)"
      @toggle="toggleRegistration($event)"
    />
  </div>
</template>

==> views/WorkshopDetail.vue <==
<script setup>
import { ref, computed } from "vue";
import { useRoute } from "vue-router";
import { useWorkshops } from "../composables/useWorkshops.js";

const route = useRoute();
const { getWorkshop } = useWorkshops();
const workshop = getWorkshop(route.params.id);

const name = ref("");
const email = ref("");
const confirmed = ref("");
const canSubmit = computed(() => false);

function submitForm() {}
</script>

<template>
  <div v-if="workshop">
    <h1>{{ workshop.title }}</h1>
    <p class="summary">{{ workshop.summary }}</p>
  </div>
  <h1 v-else>Workshop not found</h1>
</template>

==> views/RegistrationsView.vue <==
<script setup>
import { computed } from "vue";
import { useWorkshops } from "../composables/useWorkshops.js";

const { workshops, isRegistered } = useWorkshops();
const registeredWorkshops = computed(() => workshops.value.filter((w) => isRegistered(w.id)));
</script>

<template>
  <h1>My Schedule</h1>
  <p class="empty" v-if="registeredWorkshops.length === 0">No registrations yet.</p>
  <ul v-else>
    <li class="reg-item" v-for="w in registeredWorkshops" :key="w.id">{{ w.title }}</li>
  </ul>
</template>
=== solution
==> main.js <==
import { createApp } from "vue";
import App from "./App.vue";
import { router } from "./router.js";

createApp(App).use(router).mount("#app");

==> router.js <==
import { createRouter, createWebHistory } from "vue-router";
import CatalogView from "./views/CatalogView.vue";
import WorkshopDetail from "./views/WorkshopDetail.vue";
import RegistrationsView from "./views/RegistrationsView.vue";

export const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: "/", component: CatalogView },
    { path: "/workshops/:id", component: WorkshopDetail },
    { path: "/registrations", component: RegistrationsView },
  ],
});

==> App.vue <==
<script setup>
import { useWorkshops } from "./composables/useWorkshops.js";

const { registeredIds } = useWorkshops();
</script>

<template>
  <header>
    <nav>
      <router-link to="/">Workshops</router-link>
      <router-link to="/registrations">My Schedule</router-link>
      <span class="reg-count">Registered: {{ registeredIds.length }}</span>
    </nav>
  </header>
  <router-view />
</template>

==> composables/useWorkshops.js <==
import { ref } from "vue";

const workshops = ref([
  { id: "1", title: "Reactivity Deep Dive", track: "core", seats: 18, summary: "Master ref, reactive, computed, and watch." },
  { id: "2", title: "Composable Patterns", track: "architecture", seats: 12, summary: "Extract clean reusable state across views." },
  { id: "3", title: "Vue Router Lab", track: "core", seats: 20, summary: "Build multi-view SPAs with dynamic routes." },
]);
const registeredIds = ref([]);
const registrations = ref([]);

export function useWorkshops() {
  const getWorkshop = (id) => workshops.value.find((w) => w.id === id) ?? null;
  const isRegistered = (id) => registeredIds.value.includes(id);
  const toggleRegistration = (id) => {
    registeredIds.value = isRegistered(id)
      ? registeredIds.value.filter((x) => x !== id)
      : [...registeredIds.value, id];
  };
  const registerAttendee = (id, attendee) => {
    if (!isRegistered(id)) registeredIds.value = [...registeredIds.value, id];
    registrations.value.push({ workshopId: id, ...attendee });
  };
  return { workshops, registeredIds, registrations, getWorkshop, isRegistered, toggleRegistration, registerAttendee };
}

==> components/WorkshopCard.vue <==
<script setup>
defineProps({ workshop: Object, registered: Boolean });
const emit = defineEmits(["toggle"]);
</script>

<template>
  <article class="card">
    <h3>{{ workshop.title }}</h3>
    <p class="meta">{{ workshop.track }} · {{ workshop.seats }} seats</p>
    <div class="actions">
      <router-link class="details" :to="'/workshops/' + workshop.id">Details</router-link>
      <button class="reg-btn" @click="emit('toggle', workshop.id)">
        {{ registered ? "Registered ✓" : "Quick Save" }}
      </button>
    </div>
  </article>
</template>

==> views/CatalogView.vue <==
<script setup>
import { ref, computed } from "vue";
import { useWorkshops } from "../composables/useWorkshops.js";
import WorkshopCard from "../components/WorkshopCard.vue";

const { workshops, isRegistered, toggleRegistration } = useWorkshops();
const track = ref("all");
const query = ref("");
const filtered = computed(() =>
  workshops.value.filter((w) => {
    const matchTrack = track.value === "all" || w.track === track.value;
    const matchQuery = !query.value || w.title.toLowerCase().includes(query.value.toLowerCase());
    return matchTrack && matchQuery;
  }),
);
</script>

<template>
  <h1>Workshop Hub</h1>
  <div class="filters">
    <input class="search" type="text" v-model.trim="query" placeholder="Search workshops..." />
    <button class="f-all" @click="track = 'all'">All</button>
    <button class="f-core" @click="track = 'core'">Core</button>
    <button class="f-arch" @click="track = 'architecture'">Architecture</button>
  </div>
  <div class="grid">
    <WorkshopCard
      v-for="w in filtered"
      :key="w.id"
      :workshop="w"
      :registered="isRegistered(w.id)"
      @toggle="toggleRegistration($event)"
    />
  </div>
</template>

==> views/WorkshopDetail.vue <==
<script setup>
import { ref, computed } from "vue";
import { useRoute } from "vue-router";
import { useWorkshops } from "../composables/useWorkshops.js";

const route = useRoute();
const { getWorkshop, registerAttendee } = useWorkshops();
const workshop = getWorkshop(route.params.id);

const name = ref("");
const email = ref("");
const confirmed = ref("");
const canSubmit = computed(() => name.value.length >= 2 && email.value.includes("@"));

function submitForm() {
  if (!canSubmit.value || !workshop) return;
  registerAttendee(workshop.id, { name: name.value, email: email.value });
  confirmed.value = name.value;
  name.value = "";
  email.value = "";
}
</script>

<template>
  <div v-if="workshop">
    <h1>{{ workshop.title }}</h1>
    <p class="summary">{{ workshop.summary }}</p>
    <form @submit.prevent="submitForm">
      <input name="name" type="text" v-model.trim="name" placeholder="Your name" />
      <input name="email" type="email" v-model.trim="email" placeholder="you@example.com" />
      <button type="submit" :disabled="!canSubmit">Confirm Seat</button>
    </form>
    <p class="confirmation" v-if="confirmed">Confirmed for {{ confirmed }}!</p>
  </div>
  <h1 v-else>Workshop not found</h1>
</template>

==> views/RegistrationsView.vue <==
<script setup>
import { computed } from "vue";
import { useWorkshops } from "../composables/useWorkshops.js";

const { workshops, isRegistered, toggleRegistration } = useWorkshops();
const registeredWorkshops = computed(() => workshops.value.filter((w) => isRegistered(w.id)));
</script>

<template>
  <h1>My Schedule</h1>
  <p class="empty" v-if="registeredWorkshops.length === 0">No registrations yet.</p>
  <ul v-else>
    <li class="reg-item" v-for="w in registeredWorkshops" :key="w.id">
      <span>{{ w.title }}</span>
      <button class="drop-btn" @click="toggleRegistration(w.id)">Remove</button>
    </li>
  </ul>
</template>
=== tests
expr | Catalog renders 3 workshops and filters by track and search | $$(".card").length === 3 && (await $click(".f-arch"), $$(".card").length === 1 && $text(".card h3") === "Composable Patterns" && (await $click(".f-all"), await $type(".search", "router"), $$(".card").length === 1 && $text(".card h3") === "Vue Router Lab"))
expr | Quick Save toggles card label and updates Registered badge | (await $click(".card .reg-btn"), $text(".reg-count") === "Registered: 1" && $text(".card .reg-btn") === "Registered ✓" && (await $click(".card .reg-btn"), $text(".reg-count") === "Registered: 0"))
expr | Detail route validates registration form and persists to My Schedule | (await $click("a[href='/workshops/2']"), $path() === "/workshops/2" && $text("h1") === "Composable Patterns" && $("button[type=submit]")?.disabled === true && (await $type("input[name=name]", "Ada"), await $type("input[name=email]", "ada@vue.dev"), $("button[type=submit]")?.disabled === false && (await $submit("form"), $text(".confirmation") === "Confirmed for Ada!" && $text(".reg-count") === "Registered: 1" && (await $click("a[href='/registrations']"), $path() === "/registrations" && $$(".reg-item").length === 1 && $text(".reg-item") .includes("Composable Patterns")))))
