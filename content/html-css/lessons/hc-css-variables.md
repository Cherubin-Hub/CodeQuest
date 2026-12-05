---
title: CSS Variables
kind: theory_practice
---
=== theory
Imagine your brand green appears in ten rules, and then the boss picks a new green. With **CSS variables** (officially *custom properties*) you store a value once and reuse it everywhere.

Declare variables inside `:root`, which means "the whole page". Their names always start with two dashes:

```css
:root {
  --sunset: #f97316;
  --night: #1e1b4b;
}
```

Use one with `var(...)`:

```css
.ticket {
  background-color: var(--sunset);
  color: var(--night);
}
```

Now changing `--sunset` in one place recolors every rule that uses it. Variables also make your CSS easier to read, because `var(--sunset)` says *why* that color is there. Try changing a variable's value and watch the Preview update everywhere at once.
=== task
1. Add a `:root` rule that declares `--leaf: #2f855a;` and `--soil: #7b4b2a;`.
2. Change `.badge` so its `background-color` is `var(--leaf)`.
3. Change `h1` so its `color` is `var(--soil)`.
=== hint
Replace the hex values in `.badge` and `h1` with `var(--leaf)` and `var(--soil)`.
=== starter
<style>
  /* Step 1: declare --leaf and --soil in :root */

  h1 {
    color: #7b4b2a;
  }

  .badge {
    background-color: #2f855a;
    color: white;
    padding: 4px 12px;
    border-radius: 999px;
  }
</style>

<h1>The Potting Shed</h1>
<p>Monstera cuttings <span class="badge">New</span></p>
<p>Snake plant <span class="badge">Easy care</span></p>
=== solution
<style>
  :root {
    --leaf: #2f855a;
    --soil: #7b4b2a;
  }

  h1 {
    color: var(--soil);
  }

  .badge {
    background-color: var(--leaf);
    color: white;
    padding: 4px 12px;
    border-radius: 999px;
  }
</style>

<h1>The Potting Shed</h1>
<p>Monstera cuttings <span class="badge">New</span></p>
<p>Snake plant <span class="badge">Easy care</span></p>
=== tests
expr | :root declares --leaf as #2f855a | color(cssVar("--leaf")) === "#2f855a"
expr | :root declares --soil as #7b4b2a | color(cssVar("--soil")) === "#7b4b2a"
expr | .badge background uses var(--leaf) | css(".badge", "background-color") === "var(--leaf)"
expr | h1 color uses var(--soil) | css("h1", "color") === "var(--soil)"
