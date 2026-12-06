---
title: Keyboard Modifiers
kind: theory_practice
---
=== theory
You can also filter keyboard events with key modifiers like **`.enter`**, **`.esc`**, and **`.tab`**:

```vue
<input
  @keydown.enter="confirm()"
  @keydown.esc="cancel()"
/>
```

Vue checks `event.key` for you and runs your handler only when that exact key is pressed.
=== task
Build a quick note box with keyboard shortcuts in `App.vue`:
1. Keep `text = ref("")` and `committed = ref("empty")`.
2. On `<input>`:
   - `@input="text = $event.target.value"`
   - `@keydown.enter="commit()"` sets `committed.value = text.value.trim() || "empty"` and `text.value = ""`
   - `@keydown.esc="clear()"` clears `text.value = ""` and sets `committed.value = "cancelled"`
   - Bind `:value="text"` so resetting `text` clears the input box!
3. Render `<p class="out">{{ committed }}</p>`.
=== hint
Adding `:value="text"` makes clearing `text.value = ""` automatically clear the `<input>` in the DOM too!
=== starter
<script setup>
import { ref } from "vue";

const text = ref("");
const committed = ref("empty");

function commit() {}
function clear() {}
</script>

<template>
  <input type="text" :value="text" @input="text = $event.target.value" placeholder="Press Enter or Esc" />
  <p class="out">{{ committed }}</p>
</template>
=== solution
<script setup>
import { ref } from "vue";

const text = ref("");
const committed = ref("empty");

function commit() {
  committed.value = text.value.trim() || "empty";
  text.value = "";
}

function clear() {
  text.value = "";
  committed.value = "cancelled";
}
</script>

<template>
  <input
    type="text"
    :value="text"
    @input="text = $event.target.value"
    @keydown.enter="commit()"
    @keydown.esc="clear()"
    placeholder="Press Enter or Esc"
  />
  <p class="out">{{ committed }}</p>
</template>
=== tests
code | Uses @keydown.enter and @keydown.esc | /@keydown\.enter[\s\S]*@keydown\.esc/
expr | Pressing Enter commits input and clears it | (await $type("input", "Ship it"), await $keydown("input", "Enter"), $text(".out") === "Ship it" && $("input").value === "")
expr | Pressing Escape clears input and sets cancelled | (await $type("input", "Oops"), await $keydown("input", "Escape"), $text(".out") === "cancelled" && $("input").value === "")
