---
title: Specificity
kind: theory_practice
---
=== theory
When two rules set the same property on the same element, which one wins? CSS decides with **specificity**, a score for each selector:

| Selector part | Strength |
|---|---|
| type, like `p` | weakest |
| class, like `.sold-out` (also `:hover`) | stronger |
| id, like `#dates` | strongest |

Count the parts: `#dates p` has an id, so it beats `.sold-out`, which only has a class. When two selectors score the same, the rule written **later** wins.

```css
#menu a { color: gray; }        /* id + type */
#menu .special { color: red; }  /* id + class: wins */
```

You may see `!important` used to force a win. Avoid it: it breaks the normal rules and leads to more `!important` later. Make the selector a bit more specific instead.
=== task
The sold-out date should be red, but `#dates p` beats `.sold-out`, so someone added `!important`. Fix it properly:

1. Remove `!important` from the rule.
2. Change that rule's selector from `.sold-out` to `#dates .sold-out` (keep `color: #dc2626`).

Leave the `#dates p` rule as it is.
=== hint
`#dates .sold-out` has an id and a class, which beats an id and a type.
=== starter
<style>
  #dates p {
    color: #475569;
  }

  .sold-out {
    color: #dc2626 !important;
  }
</style>

<section id="dates">
  <h2>Northern Echo: Tour Dates</h2>
  <p>12 March, Lisbon</p>
  <p class="sold-out">15 March, Porto (sold out)</p>
  <p>18 March, Seville</p>
</section>
=== solution
<style>
  #dates p {
    color: #475569;
  }

  #dates .sold-out {
    color: #dc2626;
  }
</style>

<section id="dates">
  <h2>Northern Echo: Tour Dates</h2>
  <p>12 March, Lisbon</p>
  <p class="sold-out">15 March, Porto (sold out)</p>
  <p>18 March, Seville</p>
</section>
=== tests
nocode | !important is gone | /!\s*important/i
expr | #dates .sold-out sets color #dc2626 | color(css("#dates .sold-out", "color")) === "#dc2626" && !important("#dates .sold-out", "color")
expr | The old .sold-out selector was replaced | !rule(".sold-out")
expr | The #dates p rule is unchanged | color(css("#dates p", "color")) === "#475569"
