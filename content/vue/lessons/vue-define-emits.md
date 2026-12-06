---
title: Emitting Events with defineEmits
kind: theory_practice
---
=== theory
Props flow **down** from parent to child; events flow **up** from child to parent using **`defineEmits`**:

```vue
<!-- Child TagChip.vue -->
<script setup>
defineProps({ label: String });
const emit = defineEmits(["remove"]);
</script>

<template>
  <button @click="emit('remove', label)">{{ label }} ×</button>
</template>
```

The parent listens with `@remove="handleRemove($event)"` — `$event` holds the argument passed to `emit(...)`!
=== task
1. In `components/TagItem.vue`, accept `tag: String` via `defineProps`, declare `const emit = defineEmits(["removed"])`, and emit `"removed"` with `tag` when `<button class="del" @click="emit('removed', tag)">×</button>` is clicked.
2. In `App.vue`, listen to `@removed="removeTag($event)"` on `<TagItem>` and implement `removeTag(tag)` to filter it out of `tags.value`.
=== hint
In `App.vue`, write `<TagItem v-for="t in tags" :key="t" :tag="t" @removed="removeTag($event)" />`.
=== starter
==> App.vue <==
<script setup>
import { ref } from "vue";
import TagItem from "./components/TagItem.vue";

const tags = ref(["Vue", "Vite", "Router"]);

function removeTag(tag) {
  tags.value = tags.value.filter((t) => t !== tag);
}
</script>

<template>
  <div class="tags">
    <TagItem v-for="t in tags" :key="t" :tag="t" />
  </div>
</template>

==> components/TagItem.vue <==
<script setup>
defineProps({ tag: String });
</script>

<template>
  <span class="tag">
    <span class="label">{{ tag }}</span>
    <button class="del">×</button>
  </span>
</template>
=== solution
==> App.vue <==
<script setup>
import { ref } from "vue";
import TagItem from "./components/TagItem.vue";

const tags = ref(["Vue", "Vite", "Router"]);

function removeTag(tag) {
  tags.value = tags.value.filter((t) => t !== tag);
}
</script>

<template>
  <div class="tags">
    <TagItem v-for="t in tags" :key="t" :tag="t" @removed="removeTag($event)" />
  </div>
</template>

==> components/TagItem.vue <==
<script setup>
defineProps({ tag: String });
const emit = defineEmits(["removed"]);
</script>

<template>
  <span class="tag">
    <span class="label">{{ tag }}</span>
    <button class="del" @click="emit('removed', tag)">×</button>
  </span>
</template>
=== tests
code | Uses defineEmits | /defineEmits\s*\(/
expr | Starts with 3 tags | $$(".tag").length === 3
expr | Clicking delete removes the tag from parent | (await $click(".tag:first-child .del"), $$(".tag").length === 2 && $text(".tag:first-child .label") === "Vite")
