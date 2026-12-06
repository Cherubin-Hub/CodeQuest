---
title: Recap Challenge
kind: mastery
---
=== theory
Put `defineProps`, `defineEmits`, and `defineModel` together by building a **Course Review Card**!
=== task
1. In `components/StarPicker.vue`, use `const rating = defineModel({ default: 0 })` and render 5 buttons (`v-for="n in 5"`) with class `star` and `:class="{ active: n <= rating }"` that set `rating = n` on click.
2. In `components/CourseBox.vue`, accept `title: String` via `defineProps`, declare `const emit = defineEmits(["rate"])`, keep local `stars = ref(0)`, render `<h3>{{ title }}</h3>`, `<StarPicker v-model="stars" />`, and `<button class="save" :disabled="stars === 0" @click="emit('rate', { title, stars })">Save</button>`.
3. In `App.vue`, render `<CourseBox title="Vue Basics" @rate="lastReview = $event" />` and `<p class="review" v-if="lastReview">{{ lastReview.title }}: {{ lastReview.stars }}/5</p>`.
=== hint
Notice how `CourseBox` uses `<StarPicker v-model="stars" />` internally and emits the finished rating up to `App.vue`!
=== starter
==> App.vue <==
<script setup>
import { ref } from "vue";
import CourseBox from "./components/CourseBox.vue";

const lastReview = ref(null);
</script>

<template>
  <CourseBox title="Vue Basics" />
</template>

==> components/CourseBox.vue <==
<script setup>
import { ref } from "vue";
import StarPicker from "./StarPicker.vue";

defineProps({ title: String });
const stars = ref(0);
</script>

<template>
  <div class="box">
    <h3>{{ title }}</h3>
    <StarPicker />
    <button class="save">Save</button>
  </div>
</template>

==> components/StarPicker.vue <==
<script setup>
// Use defineModel
</script>

<template>
  <div class="stars"></div>
</template>
=== solution
==> App.vue <==
<script setup>
import { ref } from "vue";
import CourseBox from "./components/CourseBox.vue";

const lastReview = ref(null);
</script>

<template>
  <CourseBox title="Vue Basics" @rate="lastReview = $event" />
  <p class="review" v-if="lastReview">{{ lastReview.title }}: {{ lastReview.stars }}/5</p>
</template>

==> components/CourseBox.vue <==
<script setup>
import { ref } from "vue";
import StarPicker from "./StarPicker.vue";

const props = defineProps({ title: String });
const emit = defineEmits(["rate"]);
const stars = ref(0);
</script>

<template>
  <div class="box">
    <h3>{{ props.title }}</h3>
    <StarPicker v-model="stars" />
    <button class="save" :disabled="stars === 0" @click="emit('rate', { title: props.title, stars })">Save</button>
  </div>
</template>

==> components/StarPicker.vue <==
<script setup>
const rating = defineModel({ default: 0 });
</script>

<template>
  <div class="stars">
    <button
      v-for="n in 5"
      :key="n"
      class="star"
      :class="{ active: n <= rating }"
      @click="rating = n"
    >
      ★
    </button>
  </div>
</template>
=== tests
expr | Save starts disabled with 5 star buttons | $$(".star").length === 5 && $("button.save")?.disabled === true
expr | Picking 4 stars activates 4 stars and enables Save | (await $click(".star:nth-child(4)"), $$(".star.active").length === 4 && $("button.save")?.disabled === false)
expr | Saving emits rating and title to App.vue | (await $click(".star:nth-child(5)"), await $click("button.save"), $text(".review") === "Vue Basics: 5/5")
