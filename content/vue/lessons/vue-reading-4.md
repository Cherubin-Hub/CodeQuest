---
title: Step 4: Reading Stats and Filter Tabs
kind: theory_practice
xp: 20
---
=== theory
Let's finish **Reading List** with `computed()` stats and filter tabs (`All`, `Unread`, `Read`)!
=== task
In `App.vue`:
1. Import `computed` from `"vue"`.
2. Add `filter = ref("all")`.
3. Add `readCount = computed(() => books.value.filter((b) => b.read).length)` and `filteredBooks = computed(...)` returning all, unread (`!b.read`), or read (`b.read`) books.
4. Render `<p class="stats">Read {{ readCount }} of {{ books.length }}</p>`, filter buttons `.f-all`, `.f-unread`, `.f-read`, and loop `v-for="book in filteredBooks"`.
=== hint
Use `v-if="filteredBooks.length > 0"` on `<ul class="books">` so empty filter results also show `<p class="empty">`.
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
function toggleRead(book) { book.read = !book.read; }
function removeBook(id) { books.value = books.value.filter((b) => b.id !== id); }
</script>

<template>
  <h1>Reading List</h1>
  <!-- Add stats and filter buttons here -->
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
=== solution
<script setup>
import { ref, computed } from "vue";

let nextId = 4;
const title = ref("");
const author = ref("");
const filter = ref("all");
const books = ref([
  { id: 1, title: "Dune", author: "Frank Herbert", read: true },
  { id: 2, title: "Clean Code", author: "Robert Martin", read: false },
  { id: 3, title: "The Hobbit", author: "J.R.R. Tolkien", read: false },
]);

const readCount = computed(() => books.value.filter((b) => b.read).length);
const filteredBooks = computed(() => {
  if (filter.value === "read") return books.value.filter((b) => b.read);
  if (filter.value === "unread") return books.value.filter((b) => !b.read);
  return books.value;
});

function addBook() {
  if (!title.value || !author.value) return;
  books.value.push({ id: nextId++, title: title.value, author: author.value, read: false });
  title.value = "";
  author.value = "";
}
function toggleRead(book) { book.read = !book.read; }
function removeBook(id) { books.value = books.value.filter((b) => b.id !== id); }
</script>

<template>
  <h1>Reading List</h1>
  <p class="stats">Read {{ readCount }} of {{ books.length }}</p>
  <div class="filters">
    <button class="f-all" @click="filter = 'all'">All</button>
    <button class="f-unread" @click="filter = 'unread'">Unread</button>
    <button class="f-read" @click="filter = 'read'">Read</button>
  </div>
  <form @submit.prevent="addBook">
    <input name="title" type="text" v-model.trim="title" placeholder="Title" />
    <input name="author" type="text" v-model.trim="author" placeholder="Author" />
    <button type="submit">Add book</button>
  </form>
  <ul class="books" v-if="filteredBooks.length > 0">
    <li v-for="book in filteredBooks" :key="book.id" :class="{ read: book.read }">
      <span class="title">{{ book.title }}</span> — {{ book.author }}
      <button class="toggle" @click="toggleRead(book)">{{ book.read ? "Read ✓" : "Mark Read" }}</button>
      <button class="remove" @click="removeBook(book.id)">Remove</button>
    </li>
  </ul>
  <p class="empty" v-else>Your reading list is empty.</p>
</template>
=== tests
expr | Starts at Read 1 of 3 | $text(".stats") === "Read 1 of 3"
expr | Filtering Unread shows 2 books, Read shows 1 | (await $click(".f-unread"), $$("ul.books li").length === 2) && (await $click(".f-read"), $$("ul.books li").length === 1 && $text("li:first-child .title") === "Dune")
expr | Marking another book read updates stats to Read 2 of 3 | (await $click(".f-all"), await $click("li:nth-child(2) .toggle"), $text(".stats") === "Read 2 of 3")
