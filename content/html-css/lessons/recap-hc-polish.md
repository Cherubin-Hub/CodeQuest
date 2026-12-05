---
title: Recap: Variables, Transitions and Animation
kind: mastery
---
=== theory
You can now add real polish to a page:

- **Variables** store a value once in `:root` (`--accent: ...`) and reuse it with `var(--accent)`.
- **Transitions** go on the normal rule and smooth out changes, like `transition: transform 0.2s ease;`.
- **Transforms** move, scale or rotate without disturbing the layout.
- **Keyframes** describe an animation that plays by itself, attached with `animation`.

Let's combine them on a book club sign-up card.
=== task
1. Add `:root` with `--accent: #d97706;`.
2. In `.join`, set `background-color: var(--accent);` and `transition: transform 0.2s ease;`.
3. Add a `.join:hover` rule with `transform: scale(1.05);`.
4. Create `@keyframes fade-in` going `from` `opacity: 0;` `to` `opacity: 1;`.
5. Give `.card` the declaration `animation: fade-in 0.6s ease-out;`.
=== hint
Five small pieces: `:root`, two declarations in `.join`, a `.join:hover` rule, a `@keyframes fade-in` block and one `animation` line in `.card`.
=== starter
<style>
  /* Step 1: :root variable */

  .card {
    max-width: 22rem;
    padding: 24px;
    border-radius: 12px;
    background-color: #fffbeb;
    /* Step 5: animation */
  }

  .join {
    display: inline-block;
    color: white;
    padding: 10px 20px;
    border-radius: 999px;
    text-decoration: none;
    /* Step 2: background and transition */
  }

  /* Step 3: .join:hover */

  /* Step 4: @keyframes fade-in */
</style>

<div class="card">
  <h2>Paperback Owls Book Club</h2>
  <p>This month: a mystery set on a night train. We meet Thursday at the library.</p>
  <a class="join" href="https://example.com/join">Save my seat</a>
</div>
=== solution
<style>
  :root {
    --accent: #d97706;
  }

  .card {
    max-width: 22rem;
    padding: 24px;
    border-radius: 12px;
    background-color: #fffbeb;
    animation: fade-in 0.6s ease-out;
  }

  .join {
    display: inline-block;
    color: white;
    padding: 10px 20px;
    border-radius: 999px;
    text-decoration: none;
    background-color: var(--accent);
    transition: transform 0.2s ease;
  }

  .join:hover {
    transform: scale(1.05);
  }

  @keyframes fade-in {
    from {
      opacity: 0;
    }
    to {
      opacity: 1;
    }
  }
</style>

<div class="card">
  <h2>Paperback Owls Book Club</h2>
  <p>This month: a mystery set on a night train. We meet Thursday at the library.</p>
  <a class="join" href="https://example.com/join">Save my seat</a>
</div>
=== tests
expr | :root declares --accent as #d97706 | color(cssVar("--accent")) === "#d97706"
expr | .join uses var(--accent) and a 0.2s transform transition | css(".join", "background-color") === "var(--accent)" && (css(".join", "transition") === "transform 0.2s ease" || css(".join", "transition") === "transform 200ms ease")
expr | .join:hover scales to 1.05 | css(".join:hover", "transform") === "scale(1.05)"
expr | @keyframes fade-in exists | keyframes("fade-in")
expr | .card uses animation: fade-in 0.6s ease-out | css(".card", "animation") === "fade-in 0.6s ease-out"
