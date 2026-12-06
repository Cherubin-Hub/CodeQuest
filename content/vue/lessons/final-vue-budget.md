---
title: Challenge: Budget Tracker
kind: mastery
xp: 25
gems: 5
---
=== theory
Combine parent state, `computed`, validated form input, and a reusable child component `components/ExpenseRow.vue` using `defineProps` and `defineEmits`.
=== task
1. In `components/ExpenseRow.vue`:
   - Accept `item: Object` via `defineProps` and declare `const emit = defineEmits(["remove"])`.
   - Render `<li class="expense"><span>{{ item.title }}</span><strong>${{ item.amount }}</strong><button class="remove" @click="emit('remove', item.id)">×</button></li>`.
2. In `App.vue`:
   - Keep `budget = ref(500)` and initial `items` totaling `$180`.
   - Compute `total = computed(() => items.value.reduce((s, i) => s + i.amount, 0))` and `remaining = computed(() => budget.value - total.value)`.
   - Implement `addItem()` (ignoring empty title or non-positive amount) and `removeItem(id)`.
   - Render `.total` (`Spent: ${{ total }}`), `.remaining` (`Remaining: ${{ remaining }}`), `<p class="over-budget" v-if="remaining < 0">Over budget!</p>`, and `<ExpenseRow>` for each item.
=== hint
Remember `v-model.number="amount"` keeps `amount` numeric, and `items.value = items.value.filter((i) => i.id !== id)` handles removal cleanly.
=== starter
==> App.vue <==
<script setup>
import { ref, computed } from "vue";
import ExpenseRow from "./components/ExpenseRow.vue";

let nextId = 3;
const budget = ref(500);
const items = ref([
  { id: 1, title: "Groceries", amount: 120 },
  { id: 2, title: "Transit", amount: 60 },
]);
const title = ref("");
const amount = ref(0);

const total = computed(() => 0);
const remaining = computed(() => budget.value);

function addItem() {
  // Add validated expense and reset title/amount
}

function removeItem(id) {
  // Filter out the matching item
}
</script>

<template>
  <h1>Budget Tracker</h1>
  <p class="total">Spent: ${{ total }}</p>
  <p class="remaining">Remaining: ${{ remaining }}</p>
  <form @submit.prevent="addItem">
    <input name="title" type="text" v-model.trim="title" placeholder="Expense" />
    <input name="amount" type="number" v-model.number="amount" />
    <button type="submit">Add</button>
  </form>
  <ul>
    <ExpenseRow v-for="it in items" :key="it.id" :item="it" @remove="removeItem($event)" />
  </ul>
</template>

==> components/ExpenseRow.vue <==
<script setup>
defineProps({ item: Object });
</script>

<template>
  <li class="expense">
    <span>{{ item.title }}</span>
    <strong>${{ item.amount }}</strong>
  </li>
</template>
=== solution
==> App.vue <==
<script setup>
import { ref, computed } from "vue";
import ExpenseRow from "./components/ExpenseRow.vue";

let nextId = 3;
const budget = ref(500);
const items = ref([
  { id: 1, title: "Groceries", amount: 120 },
  { id: 2, title: "Transit", amount: 60 },
]);
const title = ref("");
const amount = ref(0);

const total = computed(() => items.value.reduce((s, i) => s + i.amount, 0));
const remaining = computed(() => budget.value - total.value);

function addItem() {
  if (!title.value || amount.value <= 0) return;
  items.value.push({ id: nextId++, title: title.value, amount: amount.value });
  title.value = "";
  amount.value = 0;
}

function removeItem(id) {
  items.value = items.value.filter((i) => i.id !== id);
}
</script>

<template>
  <h1>Budget Tracker</h1>
  <p class="total">Spent: ${{ total }}</p>
  <p class="remaining">Remaining: ${{ remaining }}</p>
  <p class="over-budget" v-if="remaining < 0">Over budget!</p>
  <form @submit.prevent="addItem">
    <input name="title" type="text" v-model.trim="title" placeholder="Expense" />
    <input name="amount" type="number" v-model.number="amount" />
    <button type="submit">Add</button>
  </form>
  <ul>
    <ExpenseRow v-for="it in items" :key="it.id" :item="it" @remove="removeItem($event)" />
  </ul>
</template>

==> components/ExpenseRow.vue <==
<script setup>
defineProps({ item: Object });
const emit = defineEmits(["remove"]);
</script>

<template>
  <li class="expense">
    <span>{{ item.title }}</span>
    <strong>${{ item.amount }}</strong>
    <button class="remove" @click="emit('remove', item.id)">×</button>
  </li>
</template>
=== tests
expr | Shows initial totals Spent: $180 and Remaining: $320 | $text(".total") === "Spent: $180" && $text(".remaining") === "Remaining: $320" && $$(".expense").length === 2
expr | Adding expense updates totals, shows over-budget warning, and removing recalculates | (await $type("input[name=title]", "Laptop"), await $type("input[name=amount]", "400"), await $submit("form"), $text(".total") === "Spent: $580" && $text(".remaining") === "Remaining: $-80" && $(".over-budget") !== null && (await $click($$(".expense .remove")[0]), $text(".total") === "Spent: $460" && $(".over-budget") === null))
