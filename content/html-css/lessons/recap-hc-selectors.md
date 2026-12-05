---
title: Recap: Selectors Deep Dive
kind: mastery
---
=== theory
You can now aim CSS with real precision:

- **Combinators**: `.a b` (inside), `.a > b` (directly inside), `h2 + p` (right after).
- **Pseudo-classes**: `:hover`, `:focus`, `:first-child`, `:last-child`, `:nth-child(odd)`.
- **Pseudo-elements**: `::before` / `::after` with `content`, and `::first-letter`.
- **Specificity**: type < class < id; on a tie the later rule wins. Reach for a more specific selector, not `!important`.

Let's put them all to work on a bike shop page.
=== task
Write four rules for the Spoke & Chain page, without `!important` and without changing the HTML:

1. `h2 + p` with `color: #64748b`.
2. `.services > li:nth-child(odd)` with `background-color: #ecfeff`.
3. `.price::before` with `content: "$"`.
4. `.book:hover` with `background-color: #0e7490`.
=== hint
Rule 2 mixes a child combinator and a pseudo-class: `.services > li:nth-child(odd) { ... }`.
=== starter
<style>
  .book {
    display: inline-block;
    padding: 8px 16px;
    background-color: #0891b2;
    color: #ffffff;
    text-decoration: none;
  }

  /* Add your four rules here */
</style>

<section class="shop">
  <h2>Spoke &amp; Chain Repairs</h2>
  <p>Quick fixes while you wait, with free coffee.</p>
  <ul class="services">
    <li>Flat tire fix <span class="price">8</span></li>
    <li>Brake tune-up <span class="price">15</span></li>
    <li>Gear adjustment <span class="price">20</span></li>
    <li>Full service <span class="price">45</span></li>
  </ul>
  <a class="book" href="https://example.com/book">Book a repair</a>
</section>
=== solution
<style>
  .book {
    display: inline-block;
    padding: 8px 16px;
    background-color: #0891b2;
    color: #ffffff;
    text-decoration: none;
  }

  h2 + p {
    color: #64748b;
  }

  .services > li:nth-child(odd) {
    background-color: #ecfeff;
  }

  .price::before {
    content: "$";
  }

  .book:hover {
    background-color: #0e7490;
  }
</style>

<section class="shop">
  <h2>Spoke &amp; Chain Repairs</h2>
  <p>Quick fixes while you wait, with free coffee.</p>
  <ul class="services">
    <li>Flat tire fix <span class="price">8</span></li>
    <li>Brake tune-up <span class="price">15</span></li>
    <li>Gear adjustment <span class="price">20</span></li>
    <li>Full service <span class="price">45</span></li>
  </ul>
  <a class="book" href="https://example.com/book">Book a repair</a>
</section>
=== tests
expr | h2 + p has color #64748b | color(css("h2 + p", "color")) === "#64748b"
expr | Odd service items get a #ecfeff background | color(css(".services > li:nth-child(odd)", "background-color")) === "#ecfeff"
expr | .price::before adds a $ sign | /^["']\$["']$/.test(css(".price::before", "content") || "")
expr | .book:hover darkens the background to #0e7490 | color(css(".book:hover", "background-color")) === "#0e7490"
nocode | No !important | /!\s*important/i
