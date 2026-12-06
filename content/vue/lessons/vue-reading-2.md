---
title: Step 2: Adding Books
kind: theory_practice
xp: 15
---
=== theory
Now let's add a form to append new books to `books`!

Using `v-model.trim` on the title and author inputs keeps them tidy, and `@submit.prevent="addBook"` prevents the page from reloading when submitted.
=== task
In `App.vue`:
1. Create `title = ref("")` and `author = ref("")`.
2. Add `<form @submit.prevent="addBook">` with `<input name="title" v-model.trim="title" placeholder="Title" />`, `<input name="author" v-model.trim="author" placeholder="Author" />`, and `<button type="submit">Add book</button>`.
3. Implement `addBook()`: if `!title.value || !author.value`, return early; otherwise push `{ id: nextId++, title: title.value, author: author.value, read: false }` into `books.value`, and clear `title.value = ""` and `author.value = ""`.
=== hint
Because `books` is a `ref([...])`, `books.value.push(...)` works directly because `ref()` wraps objects/arrays with `reactive()`!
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
</script>

<template>
  <h1>Reading List</h1>
  <form>
    <input name="title" type="text" placeholder="Title" />
    <input name="author" type="text" placeholder="Author" />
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
=== tests
expr | Submitting adds a new book and clears inputs | (await $type("input[name=title]", "  Foundation "), await $type("input[name=author]", "Isaac Asimov"), await $submit("form"), $$("ul.books li").length === 4 && $text("li:last-child .title") === "Foundation" && $("input[name=title]").value === "")
expr | Incomplete form does not add a book | (await $type("input[name=title]", "Only Title"), await $submit("form"), $$("ul.books li").length === 3)
