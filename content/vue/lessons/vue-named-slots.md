---
title: Named Slots
kind: theory_practice
---
=== theory
When a layout component needs multiple regions — like a card's header, body, and footer — give `<slot>` a `name` attribute:

```vue
<!-- CardLayout.vue -->
<template>
  <div class="card">
    <header><slot name="header"></slot></header>
    <main><slot></slot></main>
    <footer><slot name="footer"></slot></footer>
  </div>
</template>
```

In the parent, target named slots with `<template #header>` (shorthand for `v-slot:header`):

```vue
<CardLayout>
  <template #header><h2>Title</h2></template>
  <p>Main content goes into the default slot.</p>
</CardLayout>
```
=== task
1. In `components/ModalBox.vue`, add `<slot name="title"></slot>` inside `<header class="head">`, `<slot></slot>` inside `<div class="body">`, and `<slot name="actions"></slot>` inside `<footer class="foot">`.
2. In `App.vue`, wrap `<h2>Delete Project?</h2>` in `<template #title>`, `<p>This cannot be undone.</p>` in the default slot, and `<button>Confirm</button>` in `<template #actions>`.
=== hint
Use `<template #title>` and `<template #actions>` inside `<ModalBox>...</ModalBox>`.
=== starter
==> App.vue <==
<script setup>
import ModalBox from "./components/ModalBox.vue";
</script>

<template>
  <ModalBox>
    <!-- Fill title, default, and actions slots -->
  </ModalBox>
</template>

==> components/ModalBox.vue <==
<template>
  <div class="modal">
    <header class="head"></header>
    <div class="body"></div>
    <footer class="foot"></footer>
  </div>
</template>
=== solution
==> App.vue <==
<script setup>
import ModalBox from "./components/ModalBox.vue";
</script>

<template>
  <ModalBox>
    <template #title>
      <h2>Delete Project?</h2>
    </template>
    <p>This cannot be undone.</p>
    <template #actions>
      <button>Confirm</button>
    </template>
  </ModalBox>
</template>

==> components/ModalBox.vue <==
<template>
  <div class="modal">
    <header class="head"><slot name="title"></slot></header>
    <div class="body"><slot></slot></div>
    <footer class="foot"><slot name="actions"></slot></footer>
  </div>
</template>
=== tests
code | Uses named <slot> in ModalBox | /<slot\s+name=["']title["']/
code | Uses # shorthand in App.vue | /#title/
expr | Places each piece into its matching slot container | $text(".head h2") === "Delete Project?" && $text(".body p") === "This cannot be undone." && $text(".foot button") === "Confirm"
