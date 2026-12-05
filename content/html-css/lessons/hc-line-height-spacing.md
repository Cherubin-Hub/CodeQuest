---
title: Line Height and Letter Spacing
kind: theory_practice
---
=== theory
Good typography is often about the space *around* letters, not the letters themselves.

**`line-height`** sets the distance between lines of text. Cramped lines are tiring to read; a bit of air makes paragraphs comfortable. The best way to write it is a plain number with **no unit**, like `1.6`. That means "1.6 times this element's font size", so the spacing stays right even if the font size changes.

**`letter-spacing`** adds space between the letters. Small values go a long way: `1px` or `0.05em` (an `em` is the current font size). It looks great on short headings and uppercase labels, but keep it away from long paragraphs.

```css
.story {
  line-height: 1.7;
}

.kicker {
  letter-spacing: 3px;
}
```

In the Preview, compare the paragraph before and after: the words are the same, but the text suddenly feels lighter and easier to follow.
=== task
Make the travel blog easier to read:

1. A rule for `p` that sets `line-height` to `1.6` (no unit).
2. A rule for `h1` that sets `letter-spacing` to `2px`.
3. A rule for `.kicker` that sets `letter-spacing` to `0.1em`.
=== hint
Write `line-height: 1.6;` exactly like that, just the number, inside the `p` rule.
=== starter
<style>
  /* Write your spacing rules here */
</style>

<p class="kicker">Travel diary</p>
<h1>Three Days in Lisbon</h1>
<p>We rode the old yellow tram up the hill, ate custard tarts still warm from the oven, and watched the sunset paint the rooftops orange. By the third evening, the city's steep streets felt like home.</p>
=== solution
<style>
  p {
    line-height: 1.6;
  }

  h1 {
    letter-spacing: 2px;
  }

  .kicker {
    letter-spacing: 0.1em;
  }
</style>

<p class="kicker">Travel diary</p>
<h1>Three Days in Lisbon</h1>
<p>We rode the old yellow tram up the hill, ate custard tarts still warm from the oven, and watched the sunset paint the rooftops orange. By the third evening, the city's steep streets felt like home.</p>
=== tests
expr | p has a unitless line-height of 1.6 | css("p", "line-height") === "1.6"
expr | h1 letter-spacing is 2px | css("h1", "letter-spacing") === "2px"
expr | .kicker letter-spacing is 0.1em | css(".kicker", "letter-spacing") === "0.1em" || css(".kicker", "letter-spacing") === ".1em"
