---
title: Recap Challenge
kind: mastery
---
=== theory
Let's put `@click`, `$event`, `.prevent`, `.stop`, and `.enter` together in an **Interactive Command Palette**!
=== task
Complete `App.vue`:
1. Keep `query = ref("")`, `lastRun = ref("none")`, and `panelClicks = ref(0)`.
2. Inside `<div class="palette" @click="panelClicks++">`:
   - `<form @submit.prevent="runCommand">` containing `<input type="text" :value="query" @input="query = $event.target.value" @keydown.enter.prevent="runCommand" />` and `<button class="run" type="submit" @click.stop>Run</button>`.
   - `<button class="clear" type="button" @click.stop="clearAll">Clear</button>`.
3. `runCommand()` sets `lastRun.value = query.value.trim() || "none"` and clears `query.value = ""`.
4. `clearAll()` sets `query.value = ""` and `lastRun.value = "none"`.
5. Render `<p class="last">Last: {{ lastRun }}</p>` and `<p class="clicks">Panel clicks: {{ panelClicks }}</p>`.
=== hint
Notice `@click.stop` without a handler expression still stops propagation!
=== starter
<script setup>
import { ref } from "vue";

const query = ref("");
const lastRun = ref("none");
const panelClicks = ref(0);
</script>

<template>
  <div class="palette">
    <form>
      <input type="text" :value="query" @input="query = $event.target.value" placeholder="Command" />
      <button class="run" type="submit">Run</button>
      <button class="clear" type="button">Clear</button>
    </form>
  </div>
  <p class="last">Last: {{ lastRun }}</p>
  <p class="clicks">Panel clicks: {{ panelClicks }}</p>
</template>
=== solution
<script setup>
import { ref } from "vue";

const query = ref("");
const lastRun = ref("none");
const panelClicks = ref(0);

function runCommand() {
  lastRun.value = query.value.trim() || "none";
  query.value = "";
}

function clearAll() {
  query.value = "";
  lastRun.value = "none";
}
</script>

<template>
  <div class="palette" @click="panelClicks++">
    <form @submit.prevent="runCommand">
      <input
        type="text"
        :value="query"
        @input="query = $event.target.value"
        @keydown.enter.prevent="runCommand"
        placeholder="Command"
      />
      <button class="run" type="submit" @click.stop>Run</button>
      <button class="clear" type="button" @click.stop="clearAll">Clear</button>
    </form>
  </div>
  <p class="last">Last: {{ lastRun }}</p>
  <p class="clicks">Panel clicks: {{ panelClicks }}</p>
</template>
=== tests
expr | Pressing Enter runs command and clears input | (await $type("input", "format"), await $keydown("input", "Enter"), $text(".last") === "Last: format" && $("input").value === "")
expr | Clicking Clear stops bubbling to palette and resets Last | (await $type("input", "test"), await $submit("form"), await $click(".clear"), $text(".last") === "Last: none" && $text(".clicks") === "Panel clicks: 0")
expr | Clicking the palette itself increments panelClicks | (await $click(".palette"), $text(".clicks") === "Panel clicks: 1")
