---
title: Alignment, Case & Truncation
kind: theory_practice
xp: 10
---
=== theory
Tailwind handles common text transforms, alignment, and overflow truncation in one token:
- Alignment: `text-left`, `text-center`, `text-right`
- Case & decoration: `uppercase`, `italic`, `underline`
- Ellipsis: `truncate` (single-line ellipsis) or `line-clamp-2` (clamps after 2 lines)
=== task
Apply the following typography utilities:
1. Center `.hero` with `text-center`.
2. Make `.tag` `uppercase` and `italic`.
3. Make `<p class="excerpt">` clamp at 2 lines with `line-clamp-2`, and `<a class="link">` `underline`.
=== hint
Combine `uppercase italic` directly on `.tag` and `line-clamp-2` on `.excerpt`.
=== starter
<section class="hero">
  <span class="tag">Featured Guide</span>
  <p class="excerpt">This long article description wraps cleanly across two lines before truncating with an ellipsis.</p>
  <a class="link" href="#">Read full guide</a>
</section>
=== solution
<section class="hero text-center">
  <span class="tag uppercase italic">Featured Guide</span>
  <p class="excerpt line-clamp-2">This long article description wraps cleanly across two lines before truncating with an ellipsis.</p>
  <a class="link underline" href="#">Read full guide</a>
</section>
=== tests
expr | Hero is centered | twProp(".hero", "text-align") === "center"
expr | Tag is uppercase and italic | twProp(".tag", "text-transform") === "uppercase" && twProp(".tag", "font-style") === "italic"
expr | Excerpt clamps at 2 lines and link is underlined | twProp(".excerpt", "-webkit-line-clamp") === "2" && twProp(".link", "text-decoration-line") === "underline"
