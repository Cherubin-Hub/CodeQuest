---
title: Margin
kind: theory_practice
---
=== theory
**Margin** is space *outside* a box's border. It pushes neighboring boxes away, so it's how you control the gaps between elements. Margin is always transparent: the background color does not fill it.

It works just like padding: `margin` takes one, two or four values, and there are long-hand versions such as `margin-top` and `margin-bottom`.

Headings and paragraphs come with some margin built in. Setting `margin-top: 0` on a heading removes the gap above it.

One famous trick: **centering a block**. Give the box a `width`, then set the left and right margins to `auto`. The browser splits the leftover space equally on both sides:

```css
.poster {
  width: 400px;
  margin: 0 auto;
}
```

`0 auto` means "no margin top and bottom, automatic left and right". Without a width, a block already fills the whole line, so there's no leftover space to split. In the Preview, the `.page` box should sit in the middle once you're done (widen the panel if it looks full width).
=== task
Lay out the museum page:

1. A rule for `.page` with `width` `600px` and `margin` `0 auto`.
2. A rule for `h1` with `margin-top` `0`.
3. In the existing `.exhibit` rule, add `margin-bottom` `24px`.
=== hint
Centering needs both declarations in `.page`: `width: 600px;` and `margin: 0 auto;`.
=== starter
<style>
  .exhibit {
    background-color: #ede9fe;
    /* Add margin-bottom here */
  }

  /* Add the .page and h1 rules here */
</style>

<div class="page">
  <h1>Hall of Clocks</h1>
  <div class="exhibit">A tower clock from 1802, still ticking.</div>
  <div class="exhibit">A pocket watch that crossed the Atlantic.</div>
  <div class="exhibit">The world's slowest cuckoo clock.</div>
</div>
=== solution
<style>
  .exhibit {
    background-color: #ede9fe;
    margin-bottom: 24px;
  }

  .page {
    width: 600px;
    margin: 0 auto;
  }

  h1 {
    margin-top: 0;
  }
</style>

<div class="page">
  <h1>Hall of Clocks</h1>
  <div class="exhibit">A tower clock from 1802, still ticking.</div>
  <div class="exhibit">A pocket watch that crossed the Atlantic.</div>
  <div class="exhibit">The world's slowest cuckoo clock.</div>
</div>
=== tests
expr | .page is 600px wide | css(".page", "width") === "600px"
expr | .page is centered with margin: 0 auto | css(".page", "margin") === "0 auto" || css(".page", "margin") === "0px auto"
expr | h1 has no top margin | css("h1", "margin-top") === "0" || css("h1", "margin-top") === "0px"
expr | .exhibit margin-bottom is 24px | css(".exhibit", "margin-bottom") === "24px"
