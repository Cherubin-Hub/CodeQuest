---
title: Mastery Challenge
kind: mastery
---
=== theory
Time to put all your text skills together! You will build the page for a cosy book club using headings, paragraphs, emphasis, both kinds of list and a horizontal rule. Take it one piece at a time and keep an eye on the Preview.
=== task
Below the existing `h1`, build this page in order:

1. An `h2` that says `This month`.
2. A `p` that says `We are reading The Silent Orchard.` with the book title `The Silent Orchard` wrapped in `<em>`.
3. An `h2` that says `Meeting agenda`, followed by an `ol` with `Welcome and snacks`, `Chapter chat` and `Pick the next book`.
4. An `h2` that says `Bring along`, followed by a `ul` with `Your copy of the book` and `A favourite quote`.
5. An `<hr>`, then a `p` whose text `Next meeting: first Friday of the month` is wrapped in `<small>`.
=== hint
Work top to bottom. The last part looks like `<hr>` followed by `<p><small>...</small></p>`.
=== starter
<h1>Moonlight Book Club</h1>
<!-- Build the rest of the page below -->
=== solution
<h1>Moonlight Book Club</h1>
<h2>This month</h2>
<p>We are reading <em>The Silent Orchard</em>.</p>

<h2>Meeting agenda</h2>
<ol>
  <li>Welcome and snacks</li>
  <li>Chapter chat</li>
  <li>Pick the next book</li>
</ol>

<h2>Bring along</h2>
<ul>
  <li>Your copy of the book</li>
  <li>A favourite quote</li>
</ul>

<hr>
<p><small>Next meeting: first Friday of the month</small></p>
=== tests
expr | One h1 and three h2 headings in the right order | count("h1") === 1 && $$("h2").map((e) => e.textContent.trim()).join("|") === "This month|Meeting agenda|Bring along"
expr | The book title is emphasised in the paragraph | text("p em") === "The Silent Orchard" && text("p") === "We are reading The Silent Orchard."
expr | The agenda is an ordered list with three items | $$("ol > li").map((e) => e.textContent.trim()).join("|") === "Welcome and snacks|Chapter chat|Pick the next book"
expr | The bring-along list is an unordered list with two items | $$("ul > li").map((e) => e.textContent.trim()).join("|") === "Your copy of the book|A favourite quote"
expr | An hr is followed by the small print paragraph | !!$("hr + p > small") && text("hr + p small") === "Next meeting: first Friday of the month"
