---
title: Mastery Challenge
kind: mastery
---
=== theory
Let's combine named slots, fallback slots, and `<component :is="...">` in a reusable **Panel Switcher**!
=== task
1. In `components/ShellCard.vue`, provide `<header class="head"><slot name="header">Untitled</slot></header>` and `<div class="content"><slot></slot></div>`.
2. In `components/OverviewView.vue`, render `<p class="view">All systems healthy.</p>`.
3. In `components/LogsView.vue`, render `<p class="view">3 recent events.</p>`.
4. In `App.vue`, switch between `OverviewView` and `LogsView` using `<component :is="views[active]" />` inside `<ShellCard>`'s default slot, and pass `<template #header><h2>{{ active }}</h2></template>`!
=== hint
Place `<component :is="views[active]" />` directly inside `<ShellCard>` (next to `<template #header>`) so it renders into `<div class="content">`.
=== starter
==> App.vue <==
<script setup>
import { ref } from "vue";
import ShellCard from "./components/ShellCard.vue";
import OverviewView from "./components/OverviewView.vue";
import LogsView from "./components/LogsView.vue";

const views = { Overview: OverviewView, Logs: LogsView };
const active = ref("Overview");
</script>

<template>
  <button class="btn-overview" @click="active = 'Overview'">Overview</button>
  <button class="btn-logs" @click="active = 'Logs'">Logs</button>
  <ShellCard>
    <!-- Put #header and <component :is="..."> here -->
  </ShellCard>
</template>

==> components/ShellCard.vue <==
<template>
  <section class="shell">
    <header class="head"></header>
    <div class="content"></div>
  </section>
</template>

==> components/OverviewView.vue <==
<template>
  <p class="view">All systems healthy.</p>
</template>

==> components/LogsView.vue <==
<template>
  <p class="view">3 recent events.</p>
</template>
=== solution
==> App.vue <==
<script setup>
import { ref } from "vue";
import ShellCard from "./components/ShellCard.vue";
import OverviewView from "./components/OverviewView.vue";
import LogsView from "./components/LogsView.vue";

const views = { Overview: OverviewView, Logs: LogsView };
const active = ref("Overview");
</script>

<template>
  <button class="btn-overview" @click="active = 'Overview'">Overview</button>
  <button class="btn-logs" @click="active = 'Logs'">Logs</button>
  <ShellCard>
    <template #header>
      <h2>{{ active }}</h2>
    </template>
    <component :is="views[active]" />
  </ShellCard>
</template>

==> components/ShellCard.vue <==
<template>
  <section class="shell">
    <header class="head"><slot name="header">Untitled</slot></header>
    <div class="content"><slot></slot></div>
  </section>
</template>

==> components/OverviewView.vue <==
<template>
  <p class="view">All systems healthy.</p>
</template>

==> components/LogsView.vue <==
<template>
  <p class="view">3 recent events.</p>
</template>
=== tests
expr | Starts with Overview header and healthy view | $text(".head h2") === "Overview" && $text(".content .view") === "All systems healthy."
expr | Clicking Logs updates both header slot and dynamic view | (await $click(".btn-logs"), $text(".head h2") === "Logs" && $text(".content .view") === "3 recent events.")
