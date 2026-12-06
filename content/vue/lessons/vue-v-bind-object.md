---
title: Binding Multiple Attributes
kind: theory_practice
---
=== theory
If you have an object of attributes in `<script setup>`, you can apply **all** of them at once using `v-bind` without an argument:

```vue
<script setup>
const buttonAttrs = {
  id: "primary-btn",
  class: "cta",
  type: "button",
};
</script>

<template>
  <button v-bind="buttonAttrs">Continue</button>
</template>
```

Every key in `buttonAttrs` becomes an attribute on `<button>`.
=== task
In `App.vue`:
1. Define `const linkAttrs = { href: "https://vuejs.org", target: "_blank", rel: "noopener" }`.
2. Bind `v-bind="linkAttrs"` onto `<a class="docs">Read Vue Docs</a>`.
=== hint
Write `<a class="docs" v-bind="linkAttrs">Read Vue Docs</a>` in `<template>`.
=== starter
<script setup>
// Define linkAttrs here
</script>

<template>
  <a class="docs">Read Vue Docs</a>
</template>
=== solution
<script setup>
const linkAttrs = {
  href: "https://vuejs.org",
  target: "_blank",
  rel: "noopener",
};
</script>

<template>
  <a class="docs" v-bind="linkAttrs">Read Vue Docs</a>
</template>
=== tests
code | Uses v-bind="linkAttrs" | /v-bind\s*=\s*["']linkAttrs["']/
expr | Sets href, target, and rel on the link | $("a.docs")?.getAttribute("href") === "https://vuejs.org" && $("a.docs")?.getAttribute("target") === "_blank" && $("a.docs")?.getAttribute("rel") === "noopener"
