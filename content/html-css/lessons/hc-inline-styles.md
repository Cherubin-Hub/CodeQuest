---
title: Inline Styles
kind: theory_practice
---
=== theory
There is one more place CSS can live: directly on an element, in a `style` attribute. This is called an **inline style**.

```html
<p style="color: navy; background-color: lavender;">Doors open at 7 pm</p>
```

There's no selector and no braces, just declarations separated by semicolons. The style applies to that one element only.

Inline styles are quick, but in most cases a `<style>` block is better:

- **Reuse:** a class rule can style fifty elements; an inline style must be copied fifty times.
- **Tidiness:** your HTML stays about content, and all the looks live in one place.
- **Easy changes:** inline styles beat most rules in a `<style>` block, so they're hard to override later.

So when are they OK? For a quick experiment, or a true one-off. You'll also spot them in emails and in code written by tools. It's good to recognize them, even if you rarely write them.
=== task
The bakery wants its one-day sale message to stand out. Without adding a `<style>` block, give the paragraph with class `sale` a `style` attribute that sets:

- `color` to `crimson`
- `background-color` to `lemonchiffon`

Keep its text exactly as it is.
=== hint
Add `style="color: crimson; background-color: lemonchiffon;"` inside the opening `<p>` tag.
=== starter
<h2>Golden Crust Bakery</h2>
<!-- Add a style attribute to the paragraph below -->
<p class="sale">Today only: two sourdough loaves for the price of one!</p>
<p>Open 7 am to 4 pm.</p>
=== solution
<h2>Golden Crust Bakery</h2>
<p class="sale" style="color: crimson; background-color: lemonchiffon;">Today only: two sourdough loaves for the price of one!</p>
<p>Open 7 am to 4 pm.</p>
=== tests
expr | The sale text is crimson | color(inline(".sale", "color")) === "#dc143c"
expr | The sale background is lemonchiffon | color(inline(".sale", "background-color")) === "#fffacd"
expr | The sale text is unchanged | text(".sale") === "Today only: two sourdough loaves for the price of one!"
nocode | No style block this time | /<style/i
