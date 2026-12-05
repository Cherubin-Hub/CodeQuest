---
title: Labels for Inputs
kind: theory_practice
---
=== theory
A box with no label is a guessing game. Placeholder text disappears as soon as you start typing, so every input deserves a proper **label**.

The `<label>` element connects to an input in two steps:

1. Give the input a unique `id`.
2. Set the label's `for` attribute to that same id.

```html
<label for="pickup-time">Pickup time</label>
<input type="text" id="pickup-time" name="pickup">
```

Why bother?

- Screen readers read the label aloud when the input gets focus.
- Clicking the label text puts the cursor in the box. That bigger click target helps everyone, especially on phones.

Try it in the Preview: click the word next to a box and watch the cursor jump in. Remember, `id` values must be unique on the page, while `name` is what the data is called when the form is sent.
=== task
Connect the two inputs to labels:

1. Give the text input `id="guest-name"` and turn the text `Name` into a `label` with `for="guest-name"`.
2. Give the email input `id="guest-email"` and turn the text `Email` into a `label` with `for="guest-email"`.
=== hint
Write `<label for="guest-name">Name</label>` and add `id="guest-name"` to the matching `<input>`.
=== starter
<h2>Café Moonbeam Newsletter</h2>
<form>
  <!-- Turn each word into a label and connect it to its input -->
  Name
  <input type="text" name="name">
  Email
  <input type="email" name="email">
</form>
=== solution
<h2>Café Moonbeam Newsletter</h2>
<form>
  <label for="guest-name">Name</label>
  <input type="text" id="guest-name" name="name">
  <label for="guest-email">Email</label>
  <input type="email" id="guest-email" name="email">
</form>
=== tests
expr | The form has 2 labels | count("form label") === 2
expr | The Name label points to the text input | text("label[for=guest-name]") === "Name" && attr("#guest-name", "type") === "text"
expr | The Email label points to the email input | text("label[for=guest-email]") === "Email" && attr("#guest-email", "type") === "email"
expr | The inputs keep their names | !!$("input#guest-name[name=name]") && !!$("input#guest-email[name=email]")
