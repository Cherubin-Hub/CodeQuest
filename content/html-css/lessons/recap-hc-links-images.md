---
title: Recap: Links and Images
kind: mastery
---
=== theory
You can now connect and illustrate pages. `<a href="...">` makes a link with clear, meaningful text. `target="_blank"` opens a new tab and always comes with `rel="noopener"`, `#id` jumps within the page and `mailto:` starts an email. `<img>` needs `src` and `alt`, plus `width` and `height` to keep space for it. Wrap a captioned image in `<figure>` with a `<figcaption>`.
=== task
Finish the café page:

1. Wrap the image in a `figure`. Give the image `width="240"` and `height="160"`, and add a `figcaption` after it that says `Our famous cinnamon swirl`.
2. In the first paragraph, add a link with the text `See the full menu` to `https://example.com/menu` that opens in a new tab (`target="_blank"` and `rel="noopener"`).
3. In the last paragraph, add a link with the text `Book a table` to `mailto:tables@example.com`.
=== hint
Start with the figure, then add the two links inside their paragraphs. Check that every `<a>` has an `href`.
=== starter
<h1>The Copper Kettle Café</h1>
<!-- Wrap this image in a figure with a caption, and set its size -->
<img src="cinnamon-swirl.jpg" alt="A cinnamon swirl bun with white icing on a blue plate">
<p>Freshly baked every morning. </p>
<p>Planning a visit? </p>
=== solution
<h1>The Copper Kettle Café</h1>
<figure>
  <img src="cinnamon-swirl.jpg" alt="A cinnamon swirl bun with white icing on a blue plate" width="240" height="160">
  <figcaption>Our famous cinnamon swirl</figcaption>
</figure>
<p>Freshly baked every morning. <a href="https://example.com/menu" target="_blank" rel="noopener">See the full menu</a></p>
<p>Planning a visit? <a href="mailto:tables@example.com">Book a table</a></p>
=== tests
expr | The image is in a figure with the caption Our famous cinnamon swirl | !!$("figure > img") && text("figure > figcaption") === "Our famous cinnamon swirl"
expr | The image is 240 by 160 and keeps its alt text | attr("img", "width") === "240" && attr("img", "height") === "160" && attr("img", "alt") === "A cinnamon swirl bun with white icing on a blue plate"
expr | See the full menu links to https://example.com/menu | text('a[href="https://example.com/menu"]') === "See the full menu"
expr | The menu link opens in a new tab with rel="noopener" | attr('a[href="https://example.com/menu"]', "target") === "_blank" && /\bnoopener\b/.test(attr('a[href="https://example.com/menu"]', "rel") || "")
expr | Book a table is a mailto:tables@example.com link | text('a[href="mailto:tables@example.com"]') === "Book a table"
