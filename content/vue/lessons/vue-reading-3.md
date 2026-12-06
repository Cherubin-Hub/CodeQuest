---
title: Step 3: Toggling and Removing Books
kind: theory_practice
xp: 15
---
=== theory
Let's make each book row interactive so you can mark it as read/unread and remove it from the list, plus display a `v-else` empty state when no books remain.
=== task
In `App.vue`:
1. Add `toggleRead(book)` (`book.read = !book.read`) and `removeBook(id)` (`books.value = books.value.filter((b) => b.id !== id)`).
2. On `<li v-for="book in books" :key="book.id" :class="{ read: book.read }">`:
   - Add `<button class="toggle" @click="toggleRead(book)">{{ book.read ? "Read ✓" : "Mark Read" }}</button>`
   - Add `<button class="remove" @click="removeBook(book.id)">Remove</button>`
3. Wrap `<ul>` with `v-if="books.length > 0"` and add `<p class="empty" v-else>Your reading list is empty.</p>`.
=== hint
Put `v-if="books.length > 0"` on `<ul class="books">` and `v-else` on `<p class="empty">`.
=== starter
<script setup>
import { ref } from "vue";

let nextId = 4;
const title = ref("");
const author = ref("");
const books = ref([
  { id: 1, title: "Dune", author: "Frank Herbert", read: true },
  { id: 2, title: "Clean Code", author: "Robert Martin", read: false },
  { id: 3, title: "The Hobbit", author: "J.R.R. Tolkien", read: false },
]);

function addBook() {
  if (!title.value || !author.value) return;
  books.value.push({ id: nextId++, title: title.value, author: author.value, read: false });
  title.value = "";
  author.value = "";
}
</script>

<template>
  <h1>Reading List</h1>
  <form @submit.prevent="addBook">
    <input name="title" type="text" v-model.trim="title" placeholder="Title" />
    <input name="author" type="text" v-model.trim="author" placeholder="Author" />
    <button type="submit">Add book</button>
  </form>
  <ul class="books">
    <li v-for="book in books" :key="book.id">
      <span class="title">{{ book.title }}</span> — {{ book.author }}
    </li>
  </ul>
</template>
=== solution
<script setup>
import { ref } from "vue";

let nextId = 4;
const title = ref("");
const author = ref("");
const books = ref([
  { id: 1, title: "Dune", author: "Frank Herbert", read: true },
  { id: 2, title: "Clean Code", author: "Robert Martin", read: false },
  { id: 3, title: "The Hobbit", author: "J.R.R. Tolkien", read: false },
]);

function addBook() {
  if (!title.value || !author.value) return;
  books.value.push({ id: nextId++, title: title.value, author: author.value, read: false });
  title.value = "";
  author.value = "";
}

function toggleRead(book) {
  book.read = !book.read;
}

function removeBook(id) {
  books.value = books.value.filter((b) => b.id !== id);
}
</script>

<template>
  <h1>Reading List</h1>
  <form @submit.prevent="addBook">
    <input name="title" type="text" v-model.trim="title" placeholder="Title" />
    <input name="author" type="text" v-model.trim="author" placeholder="Author" />
    <button type="submit">Add book</button>
  </form>
  <ul class="books" v-if="books.length > 0">
    <li v-for="book in books" :key="book.id" :class="{ read: book.read }">
      <span class="title">{{ book.title }}</span> — {{ book.author }}
      <button class="toggle" @click="toggleRead(book)">{{ book.read ? "Read ✓" : "Mark Read" }}</button>
      <button class="remove" @click="removeBook(book.id)">Remove</button>
    </li>
  </ul>
  <p class="empty" v-else>Your reading list is empty.</p>
</template>
=== tests
expr | First book starts read | $("li:first-child")?.classList.contains("read") === true && $text("li:first-child .toggle") === "Read ✓"
expr | Clicking Mark Read updates second book | (await $click("li:nth-child(2) .toggle"), $("li:nth-child(2)")?.classList.contains("read") === true && $text("li:nth-child(2) .toggle") === "Read ✓")
expr | Removing all books shows empty message | (await $click(".remove"), await $click(".remove"), await $click(".remove"), $text(".empty") === "Your reading list is empty.")
