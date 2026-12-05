---
title: Choosing Fonts
kind: theory_practice
---
=== theory
The `font-family` property picks the typeface. Since you can't be sure which fonts a visitor has installed, you give a **font stack**: a comma-separated list of choices. The browser uses the first one it finds.

```css
body {
  font-family: Tahoma, Helvetica, sans-serif;
}

h1 {
  font-family: "Courier New", monospace;
}
```

Always end the stack with a **generic family**, a style every browser has:

| Generic | Looks like |
|---|---|
| `serif` | letters with little feet, bookish |
| `sans-serif` | clean, no feet |
| `monospace` | every letter the same width, like code |
| `cursive` | handwriting-style |

Font names with spaces go in quotes, like `"Courier New"`. Generic names are keywords, so they never get quotes.

A common trick is to set the font on `body`: everything inside inherits it, so the whole page changes at once. In the Preview, compare how the heading and paragraphs look after your change.
=== task
Give the recipe card its fonts:

1. A rule for `body` with `font-family` set to `Verdana, Arial, sans-serif`.
2. A rule for `h1` with `font-family` set to `"Palatino Linotype", Georgia, serif` (keep the quotes around the first name).
=== hint
Write `font-family: "Palatino Linotype", Georgia, serif;` inside the `h1` rule. The quotes go only around the name with a space.
=== starter
<style>
  /* Write your font rules here */
</style>

<h1>Grandma Lu's Dumplings</h1>
<p>Makes 24 dumplings. Prep time: 45 minutes.</p>
<ol>
  <li>Mix the flour and warm water.</li>
  <li>Rest the dough for 30 minutes.</li>
  <li>Fill, fold and steam.</li>
</ol>
=== solution
<style>
  body {
    font-family: Verdana, Arial, sans-serif;
  }

  h1 {
    font-family: "Palatino Linotype", Georgia, serif;
  }
</style>

<h1>Grandma Lu's Dumplings</h1>
<p>Makes 24 dumplings. Prep time: 45 minutes.</p>
<ol>
  <li>Mix the flour and warm water.</li>
  <li>Rest the dough for 30 minutes.</li>
  <li>Fill, fold and steam.</li>
</ol>
=== tests
expr | body uses Verdana first | hasFont(css("body", "font-family"), "Verdana") && /^["']?verdana/.test(css("body", "font-family"))
expr | body's stack ends with sans-serif | hasFont(css("body", "font-family"), "Arial") && /sans-serif$/.test(css("body", "font-family"))
expr | h1 uses Palatino Linotype with a serif fallback | hasFont(css("h1", "font-family"), "Palatino Linotype") && hasFont(css("h1", "font-family"), "Georgia") && /(^|, )serif$/.test(css("h1", "font-family"))
code | The multi-word font name is quoted | /["']Palatino Linotype["']/
