---
title: Recap: Text Styling
kind: mastery
---
=== theory
Your text toolkit so far:

- `font-family` with a font stack ending in a generic family; quote multi-word names.
- `font-size` in `px` or `rem`, and `font-weight` as `bold` or a number like `700`.
- `text-align`, `text-decoration` and `text-transform` for alignment, lines and case.
- A unitless `line-height` and a light touch of `letter-spacing`.

Now combine them on one page.
=== task
Style the book club newsletter:

1. `body`: `font-family` `Georgia, serif` and `line-height` `1.5`.
2. `h1`: `font-size` `2rem`, `text-align` `center` and `letter-spacing` `1px`.
3. `.month`: `text-transform` `uppercase` and `font-weight` `700`.
4. `a`: `text-decoration` `none`.
=== hint
That's four rules. `h1` gets three declarations, one per line.
=== starter
<style>
  /* Write your rules here */
</style>

<h1>The Dog-Eared Pages</h1>
<p class="month">November pick</p>
<p>This month we're reading a cozy mystery set in a lighthouse. Grab a copy, a warm drink and a blanket, and join us on the last Thursday of the month.</p>
<p><a href="https://example.com/book-club">Reserve your seat</a></p>
=== solution
<style>
  body {
    font-family: Georgia, serif;
    line-height: 1.5;
  }

  h1 {
    font-size: 2rem;
    text-align: center;
    letter-spacing: 1px;
  }

  .month {
    text-transform: uppercase;
    font-weight: 700;
  }

  a {
    text-decoration: none;
  }
</style>

<h1>The Dog-Eared Pages</h1>
<p class="month">November pick</p>
<p>This month we're reading a cozy mystery set in a lighthouse. Grab a copy, a warm drink and a blanket, and join us on the last Thursday of the month.</p>
<p><a href="https://example.com/book-club">Reserve your seat</a></p>
=== tests
expr | body uses Georgia with a serif fallback and line-height 1.5 | hasFont(css("body", "font-family"), "Georgia") && hasFont(css("body", "font-family"), "serif") && css("body", "line-height") === "1.5"
expr | h1 is 2rem and centered | css("h1", "font-size") === "2rem" && css("h1", "text-align") === "center"
expr | h1 letter-spacing is 1px | css("h1", "letter-spacing") === "1px"
expr | .month is uppercase and weight 700 | css(".month", "text-transform") === "uppercase" && (css(".month", "font-weight") === "700" || css(".month", "font-weight") === "bold")
expr | Links have no underline | css("a", "text-decoration") === "none"
