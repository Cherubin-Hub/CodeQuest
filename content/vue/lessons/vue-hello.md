---
title: Hello, Vue!
kind: theory_practice
---
=== theory
**Vue** is a progressive JavaScript framework for building interactive web interfaces.

Most Vue apps are written in **Single-File Components (`.vue`)** that group markup, logic, and styles together in one file:

```vue
<template>
  <h1>Ready to build!</h1>
</template>
```

Press **Run** to see your `App.vue` rendered live in the **Preview** tab!
=== task
Update `<template>` in `App.vue` so it renders an `<h1>` heading with the text `Hello, Vue!`.
=== hint
Put `<h1>Hello, Vue!</h1>` inside the `<template>...</template>` tags.
=== starter
<template>
  <!-- Add your <h1> heading here -->
</template>
=== solution
<template>
  <h1>Hello, Vue!</h1>
</template>
=== tests
code | Uses a <template> block | /<template>[\s\S]*<\/template>/
expr | Renders an h1 heading | $("h1") !== null
expr | The heading says Hello, Vue! | $text("h1") === "Hello, Vue!"
