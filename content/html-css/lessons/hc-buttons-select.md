---
title: Buttons, Menus and Choices
kind: theory_practice
---
=== theory
Typing isn't the only way to answer a form. A few more elements cover the rest:

- `<select>` is a dropdown. Each choice is an `<option>`, with a `value` that gets sent.
- `<textarea>` is a big box for longer text. Unlike `input`, it has a closing tag.
- `type="checkbox"` lets people tick any number of boxes.
- `type="radio"` lets people pick **only one** from a group. Radios join a group by sharing the same `name`.
- `<button type="submit">` sends the form.

```html
<select name="size">
  <option value="small">Small</option>
  <option value="large">Large</option>
</select>
<label><input type="radio" name="milk" value="oat"> Oat</label>
<label><input type="radio" name="milk" value="dairy"> Dairy</label>
<button type="submit">Order</button>
```

Wrapping an input *inside* a `label` is another way to connect them, with no `id` needed. In the Preview, click one radio and then the other: only one stays selected.
=== task
Finish the festival ticket form (keep the name field):

1. A `select` with `name="day"` and three options: `Friday`, `Saturday`, `Sunday` (values `friday`, `saturday`, `sunday`).
2. Two radio inputs with `name="ticket"`: one with `value="standard"`, one with `value="vip"`, each wrapped in a label (`Standard`, `VIP`).
3. A `textarea` with `name="notes"`.
4. A `button` with `type="submit"` that says `Book tickets`.
=== hint
Both radios need the exact same `name="ticket"`. The button text goes between `<button type="submit">` and `</button>`.
=== starter
<h2>Starlight Music Festival</h2>
<form>
  <label for="buyer">Your name</label>
  <input type="text" id="buyer" name="buyer">
  <!-- Add the select, the two radios, the textarea and the button -->
</form>
=== solution
<h2>Starlight Music Festival</h2>
<form>
  <label for="buyer">Your name</label>
  <input type="text" id="buyer" name="buyer">
  <select name="day">
    <option value="friday">Friday</option>
    <option value="saturday">Saturday</option>
    <option value="sunday">Sunday</option>
  </select>
  <label><input type="radio" name="ticket" value="standard"> Standard</label>
  <label><input type="radio" name="ticket" value="vip"> VIP</label>
  <textarea name="notes"></textarea>
  <button type="submit">Book tickets</button>
</form>
=== tests
expr | A day select with Friday, Saturday and Sunday | count("select[name=day] option") === 3 && text("select[name=day] option:nth-child(1)") === "Friday" && text("select[name=day] option:nth-child(3)") === "Sunday" && attr("select[name=day] option:nth-child(2)", "value") === "saturday"
expr | Two radios share the name ticket | count("input[type=radio][name=ticket]") === 2 && !!$("input[type=radio][value=standard]") && !!$("input[type=radio][value=vip]")
expr | A textarea named notes | !!$("form textarea[name=notes]")
expr | A submit button that says Book tickets | attr("form button", "type") === "submit" && text("form button") === "Book tickets"
