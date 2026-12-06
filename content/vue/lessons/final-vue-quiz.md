---
title: Challenge: Quiz Widget
kind: mastery
xp: 25
gems: 5
---
=== theory
Put `ref`, `computed`, `v-for`, `v-if`/`v-else`, and event handling together to build an interactive **Vue Knowledge Quiz**.
=== task
In `App.vue`:
1. Keep reactive state `index = ref(0)`, `score = ref(0)`, and `finished = ref(false)` over the 3-question `questions` array.
2. Create `current = computed(() => questions[index.value])`.
3. Implement `answer(choiceIdx)`:
   - If `choiceIdx === current.value.answer`, increment `score.value`.
   - If `index.value < questions.length - 1`, increment `index.value`; otherwise set `finished.value = true`.
4. Implement `restart()` to reset `index`, `score`, and `finished`.
5. In `<template>`:
   - When `!finished`, show `Question {{ index + 1 }} / {{ questions.length }}`, `<h3>{{ current.prompt }}</h3>`, and one `<button class="opt">` per option.
   - When `finished`, show `<p class="result">Score: {{ score }} / {{ questions.length }}</p>` and `<button class="restart" @click="restart">Play again</button>`.
=== hint
Remember to check `index.value < questions.length - 1` before deciding whether to advance or set `finished.value = true`.
=== starter
<script setup>
import { ref, computed } from "vue";

const questions = [
  { prompt: "Which API declares reactive primitive state?", options: ["ref()", "v-for", "emit()"], answer: 0 },
  { prompt: "Which directive handles two-way form binding?", options: ["v-show", "v-model", "v-once"], answer: 1 },
  { prompt: "Which hook runs after initial DOM mount?", options: ["computed", "watch", "onMounted"], answer: 2 },
];

const index = ref(0);
const score = ref(0);
const finished = ref(false);
const current = computed(() => questions[index.value]);

function answer(choiceIdx) {
  // Check choiceIdx, update score, and advance or finish
}

function restart() {
  // Reset index, score, and finished
}
</script>

<template>
  <div class="quiz">
    <h2>Vue Quiz</h2>
    <div v-if="!finished">
      <p class="progress">Question {{ index + 1 }} / {{ questions.length }}</p>
      <h3>{{ current.prompt }}</h3>
      <button class="opt" v-for="(opt, i) in current.options" :key="i" @click="answer(i)">
        {{ opt }}
      </button>
    </div>
    <div v-else>
      <p class="result">Score: {{ score }} / {{ questions.length }}</p>
      <button class="restart" @click="restart">Play again</button>
    </div>
  </div>
</template>
=== solution
<script setup>
import { ref, computed } from "vue";

const questions = [
  { prompt: "Which API declares reactive primitive state?", options: ["ref()", "v-for", "emit()"], answer: 0 },
  { prompt: "Which directive handles two-way form binding?", options: ["v-show", "v-model", "v-once"], answer: 1 },
  { prompt: "Which hook runs after initial DOM mount?", options: ["computed", "watch", "onMounted"], answer: 2 },
];

const index = ref(0);
const score = ref(0);
const finished = ref(false);
const current = computed(() => questions[index.value]);

function answer(choiceIdx) {
  if (choiceIdx === current.value.answer) score.value++;
  if (index.value < questions.length - 1) index.value++;
  else finished.value = true;
}

function restart() {
  index.value = 0;
  score.value = 0;
  finished.value = false;
}
</script>

<template>
  <div class="quiz">
    <h2>Vue Quiz</h2>
    <div v-if="!finished">
      <p class="progress">Question {{ index + 1 }} / {{ questions.length }}</p>
      <h3>{{ current.prompt }}</h3>
      <button class="opt" v-for="(opt, i) in current.options" :key="i" @click="answer(i)">
        {{ opt }}
      </button>
    </div>
    <div v-else>
      <p class="result">Score: {{ score }} / {{ questions.length }}</p>
      <button class="restart" @click="restart">Play again</button>
    </div>
  </div>
</template>
=== tests
expr | Shows first question and 3 options on load | $text(".progress") === "Question 1 / 3" && $text("h3") === "Which API declares reactive primitive state?" && $$(".opt").length === 3
expr | Answering all 3 questions shows final score and restarts cleanly | (await $click($$(".opt")[0]), $text(".progress") === "Question 2 / 3" && (await $click($$(".opt")[1]), await $click($$(".opt")[0]), $text(".result") === "Score: 2 / 3" && (await $click(".restart"), $text(".progress") === "Question 1 / 3")))
