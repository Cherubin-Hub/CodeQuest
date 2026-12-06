---
title: Mastery Challenge
kind: mastery
---
=== theory
Let's combine `v-if`, `v-else`, `v-for`, and `:key` to build a **Filterable Task Queue** with an empty state!
=== task
Complete `App.vue`:
1. Keep `filter = ref("all")` and `tasks = ref([{ id: 1, title: "Write tests", done: true }, { id: 2, title: "Review PR", done: false }, { id: 3, title: "Deploy build", done: false }])`.
2. Write `visibleTasks()` returning all tasks when `filter.value === "all"`, or only unfinished tasks (`!t.done`) when `filter.value === "open"`.
3. Render filter buttons `.f-all` and `.f-open`, plus `<button class="clear" @click="tasks = []">Clear all</button>`.
4. Render `<ul class="queue" v-if="visibleTasks().length > 0">` looping `v-for="task in visibleTasks()"` (`:key="task.id"`) with `<li :class="{ done: task.done }">{{ task.title }}</li>`, and `<p class="empty" v-else>No tasks to show.</p>`.
=== hint
Put `v-if="visibleTasks().length > 0"` on `<ul>` and `v-else` on `<p class="empty">`.
=== starter
<script setup>
import { ref } from "vue";

const filter = ref("all");
const tasks = ref([
  { id: 1, title: "Write tests", done: true },
  { id: 2, title: "Review PR", done: false },
  { id: 3, title: "Deploy build", done: false },
]);

function visibleTasks() {
  return filter.value === "all" ? tasks.value : tasks.value.filter((t) => !t.done);
}
</script>

<template>
  <button class="f-all" @click="filter = 'all'">All</button>
  <button class="f-open" @click="filter = 'open'">Open</button>
  <button class="clear" @click="tasks = []">Clear all</button>
  <!-- Render list with v-if / v-else and v-for -->
</template>
=== solution
<script setup>
import { ref } from "vue";

const filter = ref("all");
const tasks = ref([
  { id: 1, title: "Write tests", done: true },
  { id: 2, title: "Review PR", done: false },
  { id: 3, title: "Deploy build", done: false },
]);

function visibleTasks() {
  return filter.value === "all" ? tasks.value : tasks.value.filter((t) => !t.done);
}
</script>

<template>
  <button class="f-all" @click="filter = 'all'">All</button>
  <button class="f-open" @click="filter = 'open'">Open</button>
  <button class="clear" @click="tasks = []">Clear all</button>
  <ul class="queue" v-if="visibleTasks().length > 0">
    <li v-for="task in visibleTasks()" :key="task.id" :class="{ done: task.done }">
      {{ task.title }}
    </li>
  </ul>
  <p class="empty" v-else>No tasks to show.</p>
</template>
=== tests
expr | Shows 3 tasks initially with done class on first | $$("ul.queue li").length === 3 && $("li:first-child")?.classList.contains("done") === true
expr | Clicking Open shows 2 unfinished tasks | (await $click(".f-open"), $$("ul.queue li").length === 2 && $text("li:first-child") === "Review PR")
expr | Clearing tasks renders v-else empty state | (await $click(".clear"), $("ul.queue") === null && $text(".empty") === "No tasks to show.")
