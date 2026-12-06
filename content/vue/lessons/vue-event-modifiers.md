---
title: Event Modifiers
kind: theory_practice
---
=== theory
Instead of calling `event.preventDefault()` or `event.stopPropagation()` inside every handler, Vue lets you chain **event modifiers** right onto `@event`:

- `.prevent` → calls `event.preventDefault()` (essential for `@submit.prevent`)
- `.stop` → calls `event.stopPropagation()` (stops clicks from bubbling up to a parent)
- `.once` → runs the handler only on the first trigger

```vue
<form @submit.prevent="onSubmit">
  <button type="submit">Save</button>
</form>

<div @click="outerClicked()">
  <button @click.stop="innerClicked()">Only Inner</button>
</div>
```
=== task
In `App.vue`:
1. Wire `<form @submit.prevent="submitForm">` with `<input type="text" @input="draft = $event.target.value" />` and `<button type="submit">Save</button>` so submitting sets `saved.value = draft.value`.
2. Add `<div class="outer" @click="outerCount++">` containing `<button class="inner" @click.stop="innerCount++">Inner</button>`.
3. Add `<button class="bonus" @click.once="bonus += 10">Claim once</button>`.
4. Render `.saved`, `.counts` (`{{ outerCount }} / {{ innerCount }}`), and `.bonus` (`Bonus: {{ bonus }}`).
=== hint
Put `@submit.prevent="submitForm"`, `@click.stop="innerCount++"`, and `@click.once="bonus += 10"` on the matching elements.
=== starter
<script setup>
import { ref } from "vue";

const draft = ref("");
const saved = ref("none");
const outerCount = ref(0);
const innerCount = ref(0);
const bonus = ref(0);

function submitForm() {
  saved.value = draft.value;
}
</script>

<template>
  <form>
    <input type="text" @input="draft = $event.target.value" />
    <button type="submit">Save</button>
  </form>
  <p class="saved">{{ saved }}</p>

  <div class="outer" @click="outerCount++">
    <button class="inner">Inner</button>
  </div>
  <p class="counts">{{ outerCount }} / {{ innerCount }}</p>

  <button class="bonus-btn">Claim once</button>
  <p class="bonus">Bonus: {{ bonus }}</p>
</template>
=== solution
<script setup>
import { ref } from "vue";

const draft = ref("");
const saved = ref("none");
const outerCount = ref(0);
const innerCount = ref(0);
const bonus = ref(0);

function submitForm() {
  saved.value = draft.value;
}
</script>

<template>
  <form @submit.prevent="submitForm">
    <input type="text" @input="draft = $event.target.value" />
    <button type="submit">Save</button>
  </form>
  <p class="saved">{{ saved }}</p>

  <div class="outer" @click="outerCount++">
    <button class="inner" @click.stop="innerCount++">Inner</button>
  </div>
  <p class="counts">{{ outerCount }} / {{ innerCount }}</p>

  <button class="bonus-btn" @click.once="bonus += 10">Claim once</button>
  <p class="bonus">Bonus: {{ bonus }}</p>
</template>
=== tests
code | Uses .prevent, .stop, and .once modifiers | /@submit\.prevent[\s\S]*@click\.stop[\s\S]*@click\.once/
expr | Submitting form saves draft | (await $type("input", "Vue 3"), await $submit("form"), $text(".saved") === "Vue 3")
expr | Clicking Inner increments innerCount without bubbling to outer | (await $click(".inner"), $text(".counts") === "0 / 1")
expr | Clicking Claim once multiple times only adds 10 once | (await $click(".bonus-btn"), await $click(".bonus-btn"), $text(".bonus") === "Bonus: 10")
