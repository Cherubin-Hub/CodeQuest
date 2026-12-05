---
title: Mastery Challenge
kind: mastery
---
=== theory
Time to put your CSS basics to work! The Pixel Palace arcade needs a dark, glowing leaderboard. You'll combine type selectors, a selector list, classes, an id and colors, all from a single `<style>` block with no inline styles.
=== task
Style the leaderboard:

1. In the HTML, give each of the three `span` elements the class `score`, and give the **first** `li` the id `champion`.
2. A rule for `body`: `background-color` `#111827` and `color` `#f9fafb`.
3. One rule for the selector list `h1, h2`: `color` `#facc15`.
4. A rule for `.score`: `color` `#4ade80`.
5. A rule for `#champion`: `background-color` `#7c3aed`.
=== hint
Add `class="score"` to each `<span>` and `id="champion"` to the first `<li>`, then write four rules in the `<style>` block.
=== starter
<style>
  /* Write your rules here */
</style>

<h1>Pixel Palace</h1>
<h2>High Scores</h2>
<ol>
  <li>NOVA <span>98,400</span></li>
  <li>ZIGGY <span>87,150</span></li>
  <li>BLIP <span>65,020</span></li>
</ol>
=== solution
<style>
  body {
    background-color: #111827;
    color: #f9fafb;
  }

  h1, h2 {
    color: #facc15;
  }

  .score {
    color: #4ade80;
  }

  #champion {
    background-color: #7c3aed;
  }
</style>

<h1>Pixel Palace</h1>
<h2>High Scores</h2>
<ol>
  <li id="champion">NOVA <span class="score">98,400</span></li>
  <li>ZIGGY <span class="score">87,150</span></li>
  <li>BLIP <span class="score">65,020</span></li>
</ol>
=== tests
expr | body has the dark background and light text | color(css("body", "background-color")) === "#111827" && color(css("body", "color")) === "#f9fafb"
expr | h1 and h2 are #facc15 from one selector list | color(css("h1", "color")) === "#facc15" && color(css("h2", "color")) === "#facc15" && /h1\s*,\s*h2\s*\{|h2\s*,\s*h1\s*\{/.test(doc.querySelector("style").textContent)
expr | All three spans have the class score, colored #4ade80 | count("span.score") === 3 && color(css(".score", "color")) === "#4ade80"
expr | The first li is #champion with a #7c3aed background | !!$("li:first-child#champion") && color(css("#champion", "background-color")) === "#7c3aed"
nocode | No inline styles | /style\s*=/i
