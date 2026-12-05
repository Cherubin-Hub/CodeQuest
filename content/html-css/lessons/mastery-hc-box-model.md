---
title: Mastery Challenge
kind: mastery
---
=== theory
You know every layer of the box now: content, padding, border and margin. Time to build something with them! Turn this plain text into a neat concert ticket, centered on the page, with a dashed edge and a pill-shaped seat badge.
=== task
Style the ticket:

1. A rule for `*` with `box-sizing` `border-box`.
2. A rule for `.ticket` with `max-width` `360px`, `margin` `0 auto`, `padding` `20px`, `border` `2px dashed #6366f1` and `border-radius` `16px`.
3. In the existing `.seat` rule (it styles a `span`), add `display` `inline-block`, `padding` `4px 12px` and `border-radius` `999px`.
=== hint
`margin: 0 auto` together with `max-width` centers the ticket. A huge `border-radius` like `999px` gives pill-shaped ends.
=== starter
<style>
  /* Write the * and .ticket rules here */

  .seat {
    background-color: #e0e7ff;
    /* Add the seat badge declarations here */
  }
</style>

<div class="ticket">
  <h2>The Midnight Owls – Live</h2>
  <p>Friday, 8 pm · Riverside Hall</p>
  <p>Seat: <span class="seat">Row C, 14</span></p>
</div>
=== solution
<style>
  * {
    box-sizing: border-box;
  }

  .ticket {
    max-width: 360px;
    margin: 0 auto;
    padding: 20px;
    border: 2px dashed #6366f1;
    border-radius: 16px;
  }

  .seat {
    background-color: #e0e7ff;
    display: inline-block;
    padding: 4px 12px;
    border-radius: 999px;
  }
</style>

<div class="ticket">
  <h2>The Midnight Owls – Live</h2>
  <p>Friday, 8 pm · Riverside Hall</p>
  <p>Seat: <span class="seat">Row C, 14</span></p>
</div>
=== tests
expr | Every element uses box-sizing: border-box | css("*", "box-sizing") === "border-box"
expr | .ticket is at most 360px wide and centered | css(".ticket", "max-width") === "360px" && (css(".ticket", "margin") === "0 auto" || css(".ticket", "margin") === "0px auto")
expr | .ticket has 20px padding | css(".ticket", "padding") === "20px"
expr | .ticket has a 2px dashed #6366f1 border with 16px corners | css(".ticket", "border") === "2px dashed #6366f1" && css(".ticket", "border-radius") === "16px"
expr | .seat is an inline-block pill | css(".seat", "display") === "inline-block" && css(".seat", "padding") === "4px 12px" && css(".seat", "border-radius") === "999px"
