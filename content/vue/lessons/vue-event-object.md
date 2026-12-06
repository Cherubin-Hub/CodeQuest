---
title: Passing Arguments and $event
kind: theory_practice
---
=== theory
When calling a handler with custom arguments, you can also access the original DOM event using Vue's special **`$event`** variable:

```vue
<input @input="handleInput($event)" />
<button @click="select('pro', $event)">Choose Pro</button>
```

And if a handler takes only the event (`@input="onType"`), Vue passes the DOM event automatically as the first argument!
=== task
In `App.vue`:
1. Start with `text = ref("")` and `lastTag = ref("none")`.
2. Write `onType(event)` to set `text.value = event.target.value`.
3. Write `pickTag(tag, event)` to set `lastTag.value = tag + ":" + event.target.tagName`.
4. Bind `@input="onType($event)"` on `<input>`, and `@click="pickTag('vue', $event)"` on `<button class="pick">Pick Vue</button>`.
5. Render `<p class="typed">{{ text }}</p>` and `<p class="picked">{{ lastTag }}</p>`.
=== hint
Remember `event.target.tagName` on a `<button>` is `"BUTTON"`.
=== starter
<script setup>
import { ref } from "vue";

const text = ref("");
const lastTag = ref("none");
</script>

<template>
  <input type="text" placeholder="Type here" />
  <button class="pick">Pick Vue</button>
  <p class="typed">{{ text }}</p>
  <p class="picked">{{ lastTag }}</p>
</template>
=== solution
<script setup>
import { ref } from "vue";

const text = ref("");
const lastTag = ref("none");

function onType(event) {
  text.value = event.target.value;
}

function pickTag(tag, event) {
  lastTag.value = `${tag}:${event.target.tagName}`;
}
</script>

<template>
  <input type="text" @input="onType($event)" placeholder="Type here" />
  <button class="pick" @click="pickTag('vue', $event)">Pick Vue</button>
  <p class="typed">{{ text }}</p>
  <p class="picked">{{ lastTag }}</p>
</template>
=== tests
code | Passes $event in template | /\$event/
expr | Typing updates typed paragraph | (await $type("input", "Composition"), $text(".typed") === "Composition")
expr | Clicking button passes argument and $event | (await $click(".pick"), $text(".picked") === "vue:BUTTON")
