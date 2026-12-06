---
title: Two-Way Binding with v-model
kind: theory_practice
---
=== theory
Instead of writing `:value="text" @input="text = $event.target.value"` on every input, Vue gives you **`v-model`** for clean two-way binding:

```vue
<script setup>
import { ref } from "vue";
const name = ref("");
</script>

<template>
  <input v-model="name" placeholder="Your name" />
  <p>Hello, {{ name }}</p>
</template>
```

`v-model` works on `<input>`, `<textarea>`, and `<select>` elements automatically!
=== task
In `App.vue`:
1. Bind `v-model="title"` on the `<input>` and `v-model="bio"` on the `<textarea>`.
2. Render `<h2 class="preview-title">{{ title || "Untitled" }}</h2>` and `<p class="preview-bio">{{ bio || "No bio yet." }}</p>`.
=== hint
Place `v-model="title"` on `<input>` and `v-model="bio"` on `<textarea>`.
=== starter
<script setup>
import { ref } from "vue";

const title = ref("");
const bio = ref("");
</script>

<template>
  <input name="title" type="text" placeholder="Title" />
  <textarea name="bio" placeholder="Short bio"></textarea>
  <h2 class="preview-title">{{ title || "Untitled" }}</h2>
  <p class="preview-bio">{{ bio || "No bio yet." }}</p>
</template>
=== solution
<script setup>
import { ref } from "vue";

const title = ref("");
const bio = ref("");
</script>

<template>
  <input name="title" type="text" v-model="title" placeholder="Title" />
  <textarea name="bio" v-model="bio" placeholder="Short bio"></textarea>
  <h2 class="preview-title">{{ title || "Untitled" }}</h2>
  <p class="preview-bio">{{ bio || "No bio yet." }}</p>
</template>
=== tests
code | Uses v-model on input and textarea | /v-model\s*=\s*["']title["'][\s\S]*v-model\s*=\s*["']bio["']/
expr | Starts with fallback text | $text(".preview-title") === "Untitled" && $text(".preview-bio") === "No bio yet."
expr | Typing updates title and bio previews live | (await $type("input[name=title]", "Vue Engineer"), await $type("textarea[name=bio]", "Loves reactivity."), $text(".preview-title") === "Vue Engineer" && $text(".preview-bio") === "Loves reactivity.")
