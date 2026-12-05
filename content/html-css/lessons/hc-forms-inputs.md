---
title: Forms and Inputs
kind: theory_practice
---
=== theory
Forms let visitors send you information: a sign-up, a search, an order. Everything lives inside a `<form>` element, and each box people type into is an `<input>`, a void element with no closing tag.

The `type` attribute decides what kind of box you get:

| type | Good for |
|---|---|
| `text` | names, short answers |
| `email` | email addresses (checks for an @) |
| `number` | amounts, with little up/down arrows |
| `password` | secrets, shown as dots |

```html
<form>
  <input type="text" name="city" placeholder="Where to?">
  <input type="number" name="nights" required>
</form>
```

- `name` is the label the data gets when the form is sent.
- `placeholder` shows grey hint text inside an empty box.
- `required` means the form can't be sent while the box is empty.

In CodeQuest's Preview, forms never actually send anything, so feel free to type and click around.
=== task
Inside the `form`, add three inputs for the book club sign-up:

1. An input with `type="text"`, `name="reader"` and `placeholder="Your name"`.
2. An input with `type="email"`, `name="email"` and the `required` attribute.
3. An input with `type="number"` and `name="books"`.
=== hint
Each one is a single tag, for example `<input type="email" name="email" required>`.
=== starter
<h2>Join the Page Turners Book Club</h2>
<form>
  <!-- Add the three inputs here -->
</form>
=== solution
<h2>Join the Page Turners Book Club</h2>
<form>
  <input type="text" name="reader" placeholder="Your name">
  <input type="email" name="email" required>
  <input type="number" name="books">
</form>
=== tests
expr | A text input named reader with the placeholder Your name | attr("form input[name=reader]", "type") === "text" && attr("form input[name=reader]", "placeholder") === "Your name"
expr | A required email input named email | attr("form input[name=email]", "type") === "email" && $("form input[name=email]").hasAttribute("required")
expr | A number input named books | attr("form input[name=books]", "type") === "number"
expr | The form has exactly 3 inputs | count("form input") === 3
