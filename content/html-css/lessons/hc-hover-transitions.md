---
title: Hover Transitions
kind: theory_practice
---
=== theory
A `:hover` rule changes a style instantly, which can feel jumpy. A **transition** makes the browser glide from the old value to the new one.

Put the `transition` on the **normal** rule (not the hover rule), so it plays both when the mouse arrives and when it leaves:

```css
.order {
  background-color: #0f766e;
  transition: background-color 0.4s ease;
}

.order:hover,
.order:focus {
  background-color: #134e4a;
}
```

The shorthand reads: *which property*, *how long*, *what easing*.

- Duration: `0.4s` (seconds) or `400ms` (milliseconds).
- Easing: `ease`, `linear`, `ease-in`, `ease-out`, `ease-in-out`.

Adding `:focus` next to `:hover` gives keyboard users (who press Tab to move between links and buttons) the same feedback. Hover over the button in the Preview to see the smooth change.
=== task
1. In the `.play` rule, add `transition: background-color 0.3s ease;`.
2. Add one rule for the selector list `.play:hover, .play:focus` that sets `background-color` to `#44337a`.
=== hint
The transition goes inside `.play { ... }`. The new rule starts with `.play:hover, .play:focus {`.
=== starter
<style>
  .play {
    background-color: #6b46c1;
    color: white;
    padding: 12px 28px;
    border-radius: 8px;
    text-decoration: none;
    /* Step 1: add the transition here */
  }

  /* Step 2: hover and focus rule */
</style>

<h1>Pixel Pals Arcade</h1>
<p>Your next favourite retro game is one click away.</p>
<a class="play" href="https://example.com/play">Play now</a>
=== solution
<style>
  .play {
    background-color: #6b46c1;
    color: white;
    padding: 12px 28px;
    border-radius: 8px;
    text-decoration: none;
    transition: background-color 0.3s ease;
  }

  .play:hover,
  .play:focus {
    background-color: #44337a;
  }
</style>

<h1>Pixel Pals Arcade</h1>
<p>Your next favourite retro game is one click away.</p>
<a class="play" href="https://example.com/play">Play now</a>
=== tests
expr | .play has transition: background-color 0.3s ease | css(".play", "transition") === "background-color 0.3s ease" || css(".play", "transition") === "background-color 300ms ease"
expr | .play:hover sets background-color #44337a | color(css(".play:hover", "background-color")) === "#44337a"
expr | .play:focus sets background-color #44337a | color(css(".play:focus", "background-color")) === "#44337a"
expr | The normal .play background is still #6b46c1 | color(css(".play", "background-color")) === "#6b46c1"
