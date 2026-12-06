---
title: Accessing DOM Elements with Template Refs
kind: theory_practice
---
=== theory
To hold a direct reference to a DOM element inside `<script setup>`, create a `ref(null)` whose name matches a `ref="..."` attribute in `<template>`:

```vue
<script setup>
import { ref } from "vue";

const searchInput = ref(null);
function focusSearch() {
  searchInput.value?.focus();
}
</script>

<template>
  <input ref="searchInput" type="text" />
  <button @click="focusSearch">Focus</button>
</template>
```

Once the template renders, Vue automatically sets `searchInput.value` to that `<input>` DOM node!
=== task
In `App.vue`:
1. Create `const noteBox = ref(null)` and attach `ref="noteBox"` to the `<input>`.
2. Implement `fillAndFocus()` so it sets `noteBox.value.value = "Quick reminder"`, calls `noteBox.value.focus()`, and sets `status.value = "Ready"`.
3. Wire `<button @click="fillAndFocus">Prepare</button>` and display `<p class="status">{{ status }}</p>`.
=== hint
Notice `noteBox.value` is the DOM `<input>` element itself, so `noteBox.value.value` reads/writes the input's text!
=== starter
<script setup>
import { ref } from "vue";

const status = ref("Waiting");
function fillAndFocus() {}
</script>

<template>
  <input type="text" placeholder="Note" />
  <button @click="fillAndFocus">Prepare</button>
  <p class="status">{{ status }}</p>
</template>
=== solution
<script setup>
import { ref } from "vue";

const noteBox = ref(null);
const status = ref("Waiting");

function fillAndFocus() {
  if (!noteBox.value) return;
  noteBox.value.value = "Quick reminder";
  noteBox.value.focus();
  status.value = "Ready";
}
</script>

<template>
  <input ref="noteBox" type="text" placeholder="Note" />
  <button @click="fillAndFocus">Prepare</button>
  <p class="status">{{ status }}</p>
</template>
=== tests
code | Uses ref="noteBox" template ref | /ref\s*=\s*["']noteBox["']/
expr | Clicking Prepare populates input via template ref and updates status | (await $click("button"), $("input").value === "Quick reminder" && $text(".status") === "Ready")
