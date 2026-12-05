---
title: Your First CSS
kind: theory_practice
---
=== theory
So far, HTML has told the browser *what* is on the page. **CSS** (Cascading Style Sheets) tells it how things should *look*: colors, fonts, sizes and spacing.

The simplest place to write CSS is a `<style>` element at the top of your page. Inside it you write **rules**:

```css
h2 {
  color: purple;
}
```

A rule has two parts:

- The **selector** (`h2`) picks which elements to style. Here: every `h2` on the page.
- The **declarations** go inside curly braces `{ }`. Each one is a **property**, a colon, a **value**, and a semicolon: `color: purple;`

The `color` property sets the text color. You can put several rules in one `<style>` block, one after another.

```html
<style>
  h2 {
    color: purple;
  }
</style>

<h2>Leafy Corner</h2>
```

Watch the Preview as you type: once the rule is complete, the text changes color. A missing brace or semicolon is the most common slip, so check those first if nothing happens.
=== task
Inside the `<style>` block, write two rules:

1. A rule for `h1` that sets `color` to `teal`.
2. A rule for `p` that sets `color` to `gray`.
=== hint
The first rule looks like `h1 { color: teal; }`. Write the `p` rule the same way below it.
=== starter
<style>
  /* Write your rules here */
</style>

<h1>Leafy Corner Plant Shop</h1>
<p>Happy houseplants, delivered to your door.</p>
=== solution
<style>
  h1 {
    color: teal;
  }

  p {
    color: gray;
  }
</style>

<h1>Leafy Corner Plant Shop</h1>
<p>Happy houseplants, delivered to your door.</p>
=== tests
expr | There is a rule for h1 | rule("h1")
expr | The h1 color is teal | color(css("h1", "color")) === "#008080"
expr | The p color is gray | color(css("p", "color")) === "#808080"
expr | The heading and paragraph are unchanged | text("h1") === "Leafy Corner Plant Shop" && text("p") === "Happy houseplants, delivered to your door."
