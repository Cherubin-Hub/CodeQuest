---
title: Form Validation with Computed
kind: theory_practice
---
=== theory
Combining `v-model` with `computed()` makes form validation straightforward:

```js
const email = ref("");
const isEmailValid = computed(() => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value));
```

Then in `<template>`, disable the submit button with `:disabled="!isFormValid"` and show helpful hints with `v-if`!
=== task
In `App.vue`:
1. Keep `name = ref("")`, `email = ref("")`, and `submitted = ref("")`.
2. Create `nameValid = computed(() => name.value.length >= 3)` and `emailValid = computed(() => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value))`, and `formValid = computed(() => nameValid.value && emailValid.value)`.
3. Wire `<form @submit.prevent="submit">` with `v-model.trim="name"`, `v-model.trim="email"`, and `<button type="submit" :disabled="!formValid">Register</button>`.
4. Show `<p class="err" v-if="name && !nameValid">Name needs 3+ characters</p>`, and on submit set `submitted.value = \`Welcome, \${name.value}!\`` and clear both fields.
5. Render `<p class="done" v-if="submitted">{{ submitted }}</p>`.
=== hint
Put `v-if="name && !nameValid"` so the error hint only shows once the user starts typing a short name.
=== starter
<script setup>
import { ref, computed } from "vue";

const name = ref("");
const email = ref("");
const submitted = ref("");
</script>

<template>
  <form>
    <input name="name" type="text" placeholder="Name" />
    <input name="email" type="email" placeholder="Email" />
    <button type="submit">Register</button>
  </form>
</template>
=== solution
<script setup>
import { ref, computed } from "vue";

const name = ref("");
const email = ref("");
const submitted = ref("");

const nameValid = computed(() => name.value.length >= 3);
const emailValid = computed(() => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value));
const formValid = computed(() => nameValid.value && emailValid.value);

function submit() {
  if (!formValid.value) return;
  submitted.value = `Welcome, ${name.value}!`;
  name.value = "";
  email.value = "";
}
</script>

<template>
  <form @submit.prevent="submit">
    <input name="name" type="text" v-model.trim="name" placeholder="Name" />
    <p class="err" v-if="name && !nameValid">Name needs 3+ characters</p>
    <input name="email" type="email" v-model.trim="email" placeholder="Email" />
    <button type="submit" :disabled="!formValid">Register</button>
  </form>
  <p class="done" v-if="submitted">{{ submitted }}</p>
</template>
=== tests
expr | Starts disabled and shows error for short name | $("button")?.disabled === true && (await $type("input[name=name]", "Jo"), $text(".err") === "Name needs 3+ characters" && $("button")?.disabled === true)
expr | Valid form enables submit and shows confirmation | (await $type("input[name=name]", "Elena"), await $type("input[name=email]", "elena@vue.dev"), $("button")?.disabled === false && (await $submit("form"), $text(".done") === "Welcome, Elena!"))
