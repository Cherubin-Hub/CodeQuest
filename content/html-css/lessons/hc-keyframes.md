---
title: Keyframe Animations
kind: theory_practice
---
=== theory
Transitions need a trigger, like hover. An **animation** can run by itself, and loop. It has two parts.

First, describe the motion with `@keyframes` and a name. `from` is the start, `to` is the end:

```css
@keyframes bob {
  from {
    transform: translateY(0);
  }
  to {
    transform: translateY(-10px);
  }
}
```

Then attach it to an element with the `animation` shorthand: *name*, *duration*, *easing*, *how many times*, *direction*:

```css
.buoy {
  animation: bob 2s ease-in-out infinite alternate;
}
```

`infinite` repeats forever and `alternate` plays it forwards, then backwards, so it never jumps.

Some people feel sick from moving screens and ask their device to reduce motion. Respect that with a media query that switches the animation off:

```css
@media (prefers-reduced-motion: reduce) {
  .buoy {
    animation: none;
  }
}
```
=== task
1. Create `@keyframes drift` that goes `from` `transform: translateX(0);` `to` `transform: translateX(40px);`.
2. Give `.cloud` the declaration `animation: drift 3s ease-in-out infinite alternate;`.
3. Add `@media (prefers-reduced-motion: reduce)` containing a `.cloud` rule with `animation: none;`.
=== hint
The `@keyframes drift { ... }` block holds `from { ... }` and `to { ... }`. The reduced-motion query goes last.
=== starter
<style>
  /* Step 1: @keyframes drift */

  .cloud {
    display: inline-block;
    font-size: 3rem;
    /* Step 2: animation */
  }

  /* Step 3: reduced motion */
</style>

<h1>Today in Puddleton</h1>
<p class="cloud">☁</p>
<p>Light breeze, a few clouds, no rain expected.</p>
=== solution
<style>
  @keyframes drift {
    from {
      transform: translateX(0);
    }
    to {
      transform: translateX(40px);
    }
  }

  .cloud {
    display: inline-block;
    font-size: 3rem;
    animation: drift 3s ease-in-out infinite alternate;
  }

  @media (prefers-reduced-motion: reduce) {
    .cloud {
      animation: none;
    }
  }
</style>

<h1>Today in Puddleton</h1>
<p class="cloud">☁</p>
<p>Light breeze, a few clouds, no rain expected.</p>
=== tests
expr | @keyframes drift exists | keyframes("drift")
code | drift ends at translateX(40px) | /@keyframes\s+drift\s*\{[\s\S]*translateX\(\s*40px\s*\)/i
expr | .cloud uses animation: drift 3s ease-in-out infinite alternate | css(".cloud", "animation") === "drift 3s ease-in-out infinite alternate"
expr | Reduced motion turns the animation off | css(".cloud", "animation", "prefers-reduced-motion: reduce") === "none"
