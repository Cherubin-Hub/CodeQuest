---
title: Recap Challenge
kind: mastery
---
=== theory
Let's combine `onMounted`, `onUnmounted`, and a template `ref` in an **Auto-Focused Notes Panel**!
=== task
1. In `components/NotePanel.vue`:
   - Attach `ref="inputEl"` to `<input class="note-input" type="text" />` and declare `const inputEl = ref(null)`.
   - In `onMounted`, log `"Panel open"` and call `inputEl.value?.focus()`.
   - In `onUnmounted`, log `"Panel closed"`.
   - Wire `<button class="clear" @click="clear">Clear</button>` to clear `inputEl.value.value = ""` and call `inputEl.value.focus()`.
2. In `App.vue`, toggle `<NotePanel v-if="open" />` with `<button class="toggle" @click="open = !open">{{ open ? "Close" : "Open" }}</button>`.
=== hint
Remember to import `ref`, `onMounted`, and `onUnmounted` from `"vue"` inside `components/NotePanel.vue`.
=== starter
==> App.vue <==
<script setup>
import { ref } from "vue";
import NotePanel from "./components/NotePanel.vue";

const open = ref(true);
</script>

<template>
  <button class="toggle" @click="open = !open">{{ open ? "Close" : "Open" }}</button>
  <NotePanel v-if="open" />
</template>

==> components/NotePanel.vue <==
<script setup>
import { ref } from "vue";
</script>

<template>
  <div class="panel">
    <input class="note-input" type="text" placeholder="Write note" />
    <button class="clear">Clear</button>
  </div>
</template>
=== solution
==> App.vue <==
<script setup>
import { ref } from "vue";
import NotePanel from "./components/NotePanel.vue";

const open = ref(true);
</script>

<template>
  <button class="toggle" @click="open = !open">{{ open ? "Close" : "Open" }}</button>
  <NotePanel v-if="open" />
</template>

==> components/NotePanel.vue <==
<script setup>
import { ref, onMounted, onUnmounted } from "vue";

const inputEl = ref(null);

onMounted(() => {
  console.log("Panel open");
  inputEl.value?.focus();
});

onUnmounted(() => {
  console.log("Panel closed");
});

function clear() {
  if (!inputEl.value) return;
  inputEl.value.value = "";
  inputEl.value.focus();
}
</script>

<template>
  <div class="panel">
    <input ref="inputEl" class="note-input" type="text" placeholder="Write note" />
    <button class="clear" @click="clear">Clear</button>
  </div>
</template>
=== tests
output | Logs Panel open on mount | Panel open
expr | Clear button wipes input via template ref | (await $type(".note-input", "Draft"), await $click(".clear"), $(".note-input").value === "")
expr | Closing panel unmounts it and logs Panel closed | (await $click(".toggle"), $(".panel") === null && $logs().includes("Panel closed"))
