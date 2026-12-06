---
title: Mastery Challenge
kind: mastery
---
=== theory
Let's combine a shared composable and `provide`/`inject` in a **Theme & Notification Bar**!
=== task
1. In `composables/useToast.js`, create shared module-level `message = ref("")`, export `useToast()` returning `{ message, show(text), dismiss() }`.
2. In `App.vue`:
   - Create `dark = ref(false)` and `provide("darkMode", dark)`.
   - Use `const { message, show, dismiss } = useToast()`.
   - Wrap content in `<div class="shell" :class="{ dark }">`, render `<TopBar />`, `<button class="save" @click="show('Settings saved')">Save</button>`, and `<p class="toast" v-if="message"><span>{{ message }}</span> <button class="close" @click="dismiss">×</button></p>`.
3. In `components/TopBar.vue`, inject `"darkMode"` as `dark` and render `<button class="theme-btn" @click="dark = !dark">{{ dark ? "Light" : "Dark" }}</button>`.
=== hint
Notice `App.vue` uses `provide("darkMode", dark)` for theme state and `useToast()` for notifications!
=== starter
==> App.vue <==
<script setup>
import { ref } from "vue";
import TopBar from "./components/TopBar.vue";

const dark = ref(false);
</script>

<template>
  <div class="shell">
    <TopBar />
    <button class="save">Save</button>
  </div>
</template>

==> components/TopBar.vue <==
<script setup>
const dark = false;
</script>

<template>
  <button class="theme-btn">{{ dark ? "Light" : "Dark" }}</button>
</template>

==> composables/useToast.js <==
import { ref } from "vue";

export function useToast() {
  const message = ref("");
  return { message };
}
=== solution
==> App.vue <==
<script setup>
import { ref, provide } from "vue";
import TopBar from "./components/TopBar.vue";
import { useToast } from "./composables/useToast.js";

const dark = ref(false);
provide("darkMode", dark);

const { message, show, dismiss } = useToast();
</script>

<template>
  <div class="shell" :class="{ dark }">
    <TopBar />
    <button class="save" @click="show('Settings saved')">Save</button>
    <p class="toast" v-if="message">
      <span>{{ message }}</span>
      <button class="close" @click="dismiss">×</button>
    </p>
  </div>
</template>

==> components/TopBar.vue <==
<script setup>
import { inject } from "vue";

const dark = inject("darkMode");
</script>

<template>
  <button class="theme-btn" @click="dark = !dark">{{ dark ? "Light" : "Dark" }}</button>
</template>

==> composables/useToast.js <==
import { ref } from "vue";

const message = ref("");

export function useToast() {
  const show = (text) => {
    message.value = text;
  };
  const dismiss = () => {
    message.value = "";
  };
  return { message, show, dismiss };
}
=== tests
expr | Toggling theme button flips dark class on shell | $(".shell")?.classList.contains("dark") === false && (await $click(".theme-btn"), $(".shell")?.classList.contains("dark") === true && $text(".theme-btn") === "Light")
expr | Clicking Save displays toast and Close dismisses it | (await $click(".save"), $text(".toast span") === "Settings saved" && (await $click(".close"), $(".toast") === null))
