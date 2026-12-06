---
title: Challenge: Task Board
kind: mastery
xp: 25
gems: 5
---
=== theory
Build a three-column **Kanban Task Board** using `ref`, `computed`, `v-for`, `v-model.trim`, and `@submit.prevent`.
=== task
In `App.vue`:
1. Compute `todoTasks`, `doingTasks`, and `doneTasks` by filtering `tasks.value` by `status`.
2. Implement `addTask()` so submitting the form with a non-empty `draft.value` pushes `{ id: nextId++, title: draft.value, status: "todo" }` and clears `draft.value`.
3. Implement `advance(task)` to promote `"todo"` → `"doing"` and `"doing"` → `"done"`.
4. Render `.col-todo`, `.col-doing`, and `.col-done` sections with `<span class="count">{{ ...length }}</span>` and task cards `.task`, showing `<button class="advance" v-if="t.status !== 'done'" @click="advance(t)">Move →</button>`.
=== hint
Use `computed(() => tasks.value.filter((t) => t.status === "..."))` for each column and mutate `task.status` directly inside `advance(task)`.
=== starter
<script setup>
import { ref, computed } from "vue";

let nextId = 3;
const draft = ref("");
const tasks = ref([
  { id: 1, title: "Design wireframes", status: "todo" },
  { id: 2, title: "Build header", status: "doing" },
]);

const todoTasks = computed(() => tasks.value.filter((t) => t.status === "todo"));
const doingTasks = computed(() => []);
const doneTasks = computed(() => []);

function addTask() {
  // Push a new todo task and clear draft
}

function advance(task) {
  // Move todo -> doing -> done
}
</script>

<template>
  <h1>Sprint Board</h1>
  <form @submit.prevent="addTask">
    <input class="task-input" type="text" v-model.trim="draft" placeholder="New task..." />
    <button type="submit">Add</button>
  </form>
  <div class="board">
    <section class="col col-todo">
      <h3>To Do (<span class="count">{{ todoTasks.length }}</span>)</h3>
      <div class="task" v-for="t in todoTasks" :key="t.id">
        <span>{{ t.title }}</span>
        <button class="advance" @click="advance(t)">Move →</button>
      </div>
    </section>
    <section class="col col-doing">
      <h3>Doing (<span class="count">{{ doingTasks.length }}</span>)</h3>
      <div class="task" v-for="t in doingTasks" :key="t.id">
        <span>{{ t.title }}</span>
        <button class="advance" @click="advance(t)">Move →</button>
      </div>
    </section>
    <section class="col col-done">
      <h3>Done (<span class="count">{{ doneTasks.length }}</span>)</h3>
      <div class="task" v-for="t in doneTasks" :key="t.id">
        <span>{{ t.title }}</span>
      </div>
    </section>
  </div>
</template>
=== solution
<script setup>
import { ref, computed } from "vue";

let nextId = 3;
const draft = ref("");
const tasks = ref([
  { id: 1, title: "Design wireframes", status: "todo" },
  { id: 2, title: "Build header", status: "doing" },
]);

const todoTasks = computed(() => tasks.value.filter((t) => t.status === "todo"));
const doingTasks = computed(() => tasks.value.filter((t) => t.status === "doing"));
const doneTasks = computed(() => tasks.value.filter((t) => t.status === "done"));

function addTask() {
  if (!draft.value) return;
  tasks.value.push({ id: nextId++, title: draft.value, status: "todo" });
  draft.value = "";
}

function advance(task) {
  if (task.status === "todo") task.status = "doing";
  else if (task.status === "doing") task.status = "done";
}
</script>

<template>
  <h1>Sprint Board</h1>
  <form @submit.prevent="addTask">
    <input class="task-input" type="text" v-model.trim="draft" placeholder="New task..." />
    <button type="submit">Add</button>
  </form>
  <div class="board">
    <section class="col col-todo">
      <h3>To Do (<span class="count">{{ todoTasks.length }}</span>)</h3>
      <div class="task" v-for="t in todoTasks" :key="t.id">
        <span>{{ t.title }}</span>
        <button class="advance" @click="advance(t)">Move →</button>
      </div>
    </section>
    <section class="col col-doing">
      <h3>Doing (<span class="count">{{ doingTasks.length }}</span>)</h3>
      <div class="task" v-for="t in doingTasks" :key="t.id">
        <span>{{ t.title }}</span>
        <button class="advance" @click="advance(t)">Move →</button>
      </div>
    </section>
    <section class="col col-done">
      <h3>Done (<span class="count">{{ doneTasks.length }}</span>)</h3>
      <div class="task" v-for="t in doneTasks" :key="t.id">
        <span>{{ t.title }}</span>
      </div>
    </section>
  </div>
</template>
=== tests
expr | Renders initial To Do, Doing, and Done column counts | $text(".col-todo .count") === "1" && $text(".col-doing .count") === "1" && $text(".col-done .count") === "0"
expr | Adding a task puts it in To Do and advancing moves tasks across columns | (await $type(".task-input", "Write tests"), await $submit("form"), $text(".col-todo .count") === "2" && (await $click(".col-todo .advance"), $text(".col-todo .count") === "1" && $text(".col-doing .count") === "2" && (await $click(".col-doing .advance"), $text(".col-done .count") === "1")))
