---
title: Mastery Challenge
kind: mastery
---
=== theory
Put `v-model`, modifiers, `<select>`, checkboxes, `computed()`, and `@submit.prevent` together in an **Event RSVP Form**!
=== task
Complete `App.vue`:
1. Fields: `guestName = ref("")`, `guests = ref(1)`, `diet = ref("none")`, `agreed = ref(false)`, `confirmed = ref("")`.
2. Computed `canSubmit = computed(() => guestName.value.length >= 2 && guests.value >= 1 && agreed.value)`.
3. Form bindings:
   - `input[name=guestName]` → `v-model.trim="guestName"`
   - `input[name=guests]` → `v-model.number="guests"`
   - `select[name=diet]` → `v-model="diet"` (`none`, `vegan`, `gluten-free`)
   - `input[name=agreed]` → `type="checkbox"` + `v-model="agreed"`
   - `<button type="submit" :disabled="!canSubmit">Confirm RSVP</button>`
4. On submit (`@submit.prevent="rsvp"`), set `confirmed.value = \`\${guestName.value} (\${guests.value}, \${diet.value})\`` and reset fields.
5. Render `<p class="confirmed" v-if="confirmed">{{ confirmed }}</p>`.
=== hint
Notice `guests` uses `v-model.number` so `guests.value >= 1` compares numbers cleanly!
=== starter
<script setup>
import { ref, computed } from "vue";

const guestName = ref("");
const guests = ref(1);
const diet = ref("none");
const agreed = ref(false);
const confirmed = ref("");
</script>

<template>
  <form>
    <input name="guestName" type="text" placeholder="Your name" />
    <input name="guests" type="number" />
    <select name="diet">
      <option value="none">No preference</option>
      <option value="vegan">Vegan</option>
      <option value="gluten-free">Gluten-free</option>
    </select>
    <label><input name="agreed" type="checkbox" /> Agree to guidelines</label>
    <button type="submit">Confirm RSVP</button>
  </form>
</template>
=== solution
<script setup>
import { ref, computed } from "vue";

const guestName = ref("");
const guests = ref(1);
const diet = ref("none");
const agreed = ref(false);
const confirmed = ref("");

const canSubmit = computed(() => guestName.value.length >= 2 && guests.value >= 1 && agreed.value);

function rsvp() {
  if (!canSubmit.value) return;
  confirmed.value = `${guestName.value} (${guests.value}, ${diet.value})`;
  guestName.value = "";
  guests.value = 1;
  diet.value = "none";
  agreed.value = false;
}
</script>

<template>
  <form @submit.prevent="rsvp">
    <input name="guestName" type="text" v-model.trim="guestName" placeholder="Your name" />
    <input name="guests" type="number" v-model.number="guests" />
    <select name="diet" v-model="diet">
      <option value="none">No preference</option>
      <option value="vegan">Vegan</option>
      <option value="gluten-free">Gluten-free</option>
    </select>
    <label><input name="agreed" type="checkbox" v-model="agreed" /> Agree to guidelines</label>
    <button type="submit" :disabled="!canSubmit">Confirm RSVP</button>
  </form>
  <p class="confirmed" v-if="confirmed">{{ confirmed }}</p>
</template>
=== tests
expr | Button stays disabled until name, guests, and agreement are valid | $("button")?.disabled === true && (await $type("input[name=guestName]", "Aria"), $("button")?.disabled === true)
expr | Valid RSVP submits formatted summary and resets | (await $type("input[name=guestName]", "  Aria "), await $type("input[name=guests]", "3"), await $type("select[name=diet]", "vegan"), await $click("input[name=agreed]"), $("button")?.disabled === false && (await $submit("form"), $text(".confirmed") === "Aria (3, vegan)" && $("input[name=guestName]").value === ""))
