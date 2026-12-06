---
title: Step 1: Book List State
kind: theory_practice
xp: 15
---
=== theory
Welcome to your first Vue project! Over four steps you'll build a **Reading List** tracker:

1. Display a list of books stored in a `ref()`.
2. Add new books with a form using `v-model` and `@submit.prevent`.
3. Toggle read status and delete books.
4. Add `computed()` stats and filter tabs.

Let's start with Step 1: creating the starting books in `ref([...])` and rendering them with `v-for`.
=== task
In `App.vue`:
1. Store the three starting books in `const books = ref([...])`:
   - `{ id: 1, title: "Dune", author: "Frank Herbert", read: true }`
   - `{ id: 2, title: "Clean Code", author: "Robert Martin", read: false }`
   - `{ id: 3, title: "The Hobbit", author: "J.R.R. Tolkien", read: false }`
2. Inside `<ul class="books">`, render one `<li>` per book using `v-for="book in books"` and `:key="book.id"`.
3. Inside each `<li>`, show `<span class="title">{{ book.title }}</span> — {{ book.author }}`.
=== hint
Write `<li v-for="book in books" :key="book.id"><span class="title">{{ book.title }}</span> — {{ book.author }}</li>`.
=== starter
<script setup>
import { ref } from "vue";

const books = ref([
  { id: 1, title: "Dune", author: "Frank Herbert", read: true },
  { id: 2, title: "Clean Code", author: "Robert Martin", read: false },
  { id: 3, title: "The Hobbit", author: "J.R.R. Tolkien", read: false },
]);
</script>

<template>
  <h1>Reading List</h1>
  <ul class="books">
    <!-- Render books with v-for -->
  </ul>
</template>
=== solution
<script setup>
import { ref } from "vue";

const books = ref([
  { id: 1, title: "Dune", author: "Frank Herbert", read: true },
  { id: 2, title: "Clean Code", author: "Robert Martin", read: false },
  { id: 3, title: "The Hobbit", author: "J.R.R. Tolkien", read: false },
]);
</script>

<template>
  <h1>Reading List</h1>
  <ul class="books">
    <li v-for="book in books" :key="book.id">
      <span class="title">{{ book.title }}</span> — {{ book.author }}
    </li>
  </ul>
</template>
=== tests
expr | Renders Reading List heading | $text("h1") === "Reading List"
expr | Lists all 3 books | $$("ul.books li").length === 3 && $text("li:first-child .title") === "Dune" && $text("li:last-child .title") === "The Hobbit"
code | Uses v-for with :key | /v-for[\s\S]*:key/
