---
title: Content Distribution with Slots
kind: theory_practice
---
=== theory
Props pass data values into a child component, while **`<slot>`** lets the parent pass **HTML markup** inside a child wrapper component:

```vue
<!-- FancyButton.vue -->
<template>
  <button class="fancy">
    <slot>Click me</slot>
  </button>
</template>
```

Any content between `<slot>` and `</slot>` acts as **fallback content** when the parent leaves `<FancyButton />` empty!
=== task
1. In `components/AlertBanner.vue`, put `<slot>No alerts right now.</slot>` inside `<div class="banner">`.
2. In `App.vue`, render two `<AlertBanner>` components:
   - First with `<strong>Maintenance tonight</strong> at 10 PM.` inside
   - Second empty (`<AlertBanner />`) so it displays the fallback text!
=== hint
`<AlertBanner />` with no children automatically falls back to `<slot>No alerts right now.</slot>`.
=== starter
==> App.vue <==
<script setup>
import AlertBanner from "./components/AlertBanner.vue";
</script>

<template>
  <AlertBanner>
    <strong>Maintenance tonight</strong> at 10 PM.
  </AlertBanner>
  <AlertBanner />
</template>

==> components/AlertBanner.vue <==
<template>
  <div class="banner">
    <!-- Add <slot> with fallback text here -->
  </div>
</template>
=== solution
==> App.vue <==
<script setup>
import AlertBanner from "./components/AlertBanner.vue";
</script>

<template>
  <AlertBanner>
    <strong>Maintenance tonight</strong> at 10 PM.
  </AlertBanner>
  <AlertBanner />
</template>

==> components/AlertBanner.vue <==
<template>
  <div class="banner">
    <slot>No alerts right now.</slot>
  </div>
</template>
=== tests
code | Uses <slot> with fallback | /<slot>[\s\S]*<\/slot>/
expr | First banner renders projected strong tag | $text(".banner:first-child strong") === "Maintenance tonight" && $text(".banner:first-child") === "Maintenance tonight at 10 PM."
expr | Second empty banner renders fallback text | $text("[data-cq-comp]:last-child .banner") === "No alerts right now."
