---
title: Recap Challenge
kind: mastery
---
=== theory
Let's combine `reactive()`, `computed()`, and `watch()` in a **Live Tip & Split Calculator**!
=== task
Complete `App.vue`:
1. Use `const bill = reactive({ amount: 60, tipPercent: 15, people: 2 })`.
2. Compute:
   - `tipAmount = computed(() => Math.round(bill.amount * (bill.tipPercent / 100) * 100) / 100)`
   - `total = computed(() => bill.amount + tipAmount.value)`
   - `perPerson = computed(() => Math.round((total.value / bill.people) * 100) / 100)`
3. Add a `watch(perPerson, (v) => console.log("Per person:", v))`.
4. Render `.tip` (`Tip: {{ tipAmount }}`), `.total` (`Total: {{ total }}`), and `.each` (`Each: {{ perPerson }}`), plus buttons to add `10` to `amount` (`.add-bill`), change `tipPercent` to `20` (`.tip-20`), and add `1` person (`.add-person`).
=== hint
Remember `total.value` and `tipAmount.value` are computed refs, while `bill.amount` and `bill.people` are properties on a `reactive()` object!
=== starter
<script setup>
import { reactive, computed, watch } from "vue";

const bill = reactive({
  amount: 60,
  tipPercent: 15,
  people: 2,
});
</script>

<template>
  <p class="tip">Tip: </p>
  <p class="total">Total: </p>
  <p class="each">Each: </p>
  <button class="add-bill" @click="bill.amount += 10">+$10</button>
  <button class="tip-20" @click="bill.tipPercent = 20">20% Tip</button>
  <button class="add-person" @click="bill.people++">+1 Person</button>
</template>
=== solution
<script setup>
import { reactive, computed, watch } from "vue";

const bill = reactive({
  amount: 60,
  tipPercent: 15,
  people: 2,
});

const tipAmount = computed(() => Math.round(bill.amount * (bill.tipPercent / 100) * 100) / 100);
const total = computed(() => bill.amount + tipAmount.value);
const perPerson = computed(() => Math.round((total.value / bill.people) * 100) / 100);

watch(perPerson, (v) => {
  console.log("Per person:", v);
});
</script>

<template>
  <p class="tip">Tip: {{ tipAmount }}</p>
  <p class="total">Total: {{ total }}</p>
  <p class="each">Each: {{ perPerson }}</p>
  <button class="add-bill" @click="bill.amount += 10">+$10</button>
  <button class="tip-20" @click="bill.tipPercent = 20">20% Tip</button>
  <button class="add-person" @click="bill.people++">+1 Person</button>
</template>
=== tests
expr | Starts at Tip: 9, Total: 69, Each: 34.5 | $text(".tip") === "Tip: 9" && $text(".total") === "Total: 69" && $text(".each") === "Each: 34.5"
expr | Updating tip to 20% and adding a person recalculates and logs | (await $click(".tip-20"), await $click(".add-person"), $text(".tip") === "Tip: 12" && $text(".total") === "Total: 72" && $text(".each") === "Each: 24" && $logs().includes("Per person: 24"))
