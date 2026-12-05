---
title: Alignment, Lines and Capitals
kind: theory_practice
---
=== theory
Three more text properties you'll reach for all the time:

**`text-align`** lines text up inside its box: `left` (the default for English), `center`, `right` or `justify`.

**`text-decoration`** adds or removes lines:

- `underline` draws a line under the text.
- `line-through` crosses it out, nice for an old price.
- `none` removes lines. Links are underlined by default, and `text-decoration: none` is how designers take that away.

**`text-transform`** changes letter case on screen without touching your HTML: `uppercase`, `lowercase` or `capitalize` (first letter of each word).

```css
.ribbon {
  text-align: right;
  text-transform: capitalize;
}

.expired {
  text-decoration: line-through;
}
```

One caution: if you remove the underline from links, make sure they still stand out some other way (a color, for example), or visitors won't know they can click. Check the Preview: the HTML text stays the same, only its look changes.
=== task
Style the bike shop page:

1. A rule for `h1` that sets `text-align` to `center`.
2. A rule for `a` that sets `text-decoration` to `none`.
3. A rule for `.tag` that sets `text-transform` to `uppercase`.
4. A rule for `.old-price` that sets `text-decoration` to `line-through`.
=== hint
Four small rules, one declaration each, for example `.tag { text-transform: uppercase; }`.
=== starter
<style>
  /* Write your four rules here */
</style>

<h1>Spoke &amp; Sprocket Bikes</h1>
<p class="tag">Spring sale</p>
<p>City cruiser: <span class="old-price">$480</span> $399</p>
<p><a href="https://example.com/bikes">Browse all bikes</a></p>
=== solution
<style>
  h1 {
    text-align: center;
  }

  a {
    text-decoration: none;
  }

  .tag {
    text-transform: uppercase;
  }

  .old-price {
    text-decoration: line-through;
  }
</style>

<h1>Spoke &amp; Sprocket Bikes</h1>
<p class="tag">Spring sale</p>
<p>City cruiser: <span class="old-price">$480</span> $399</p>
<p><a href="https://example.com/bikes">Browse all bikes</a></p>
=== tests
expr | h1 is centered | css("h1", "text-align") === "center"
expr | Links have no underline | css("a", "text-decoration") === "none"
expr | .tag is uppercase | css(".tag", "text-transform") === "uppercase"
expr | .old-price is crossed out | css(".old-price", "text-decoration") === "line-through"
expr | The tag text in the HTML is unchanged | text(".tag") === "Spring sale"
