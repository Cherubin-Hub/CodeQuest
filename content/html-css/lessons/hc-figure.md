---
title: Figures and Captions
kind: theory_practice
---
=== theory
When an image comes with a caption, wrap them together in a `<figure>`. The caption goes in a `<figcaption>`, either first or last inside the figure:

```html
<figure>
  <img src="lighthouse.jpg" alt="A white lighthouse on a rocky point at sunset">
  <figcaption>Gull Rock Lighthouse, still guiding ships after 150 years.</figcaption>
</figure>
```

Why bother? The `<figure>` tells browsers and screen readers that the caption belongs to *this* image, not to the paragraph next to it. It also works for other things you refer to, like a diagram or a short code sample.

The alt text and the caption do different jobs. The alt text replaces the picture for people who cannot see it, while the caption adds information that *everyone* reads, like a name, a date or a credit. In the Preview, figures are indented a little from the sides.
=== task
Wrap the compass image in a `figure`, and add a `figcaption` after the image (inside the figure) that says `Brass ship's compass, around 1820`.
=== hint
The structure is `<figure>`, then the `<img ...>`, then `<figcaption>...</figcaption>`, then `</figure>`.
=== starter
<h1>Harbour Maritime Museum</h1>
<!-- Wrap the image in a figure and add a caption -->
<img src="compass.jpg" alt="An old brass compass with a cracked glass face">
<p>Found in the wreck of a merchant ship in 1962.</p>
=== solution
<h1>Harbour Maritime Museum</h1>
<figure>
  <img src="compass.jpg" alt="An old brass compass with a cracked glass face">
  <figcaption>Brass ship's compass, around 1820</figcaption>
</figure>
<p>Found in the wreck of a merchant ship in 1962.</p>
=== tests
expr | The image is inside a figure | count("figure") === 1 && !!$("figure > img")
expr | The figure has a figcaption after the image | !!$("figure > img + figcaption")
expr | The caption says Brass ship's compass, around 1820 | text("figcaption") === "Brass ship's compass, around 1820"
expr | The image keeps its src and alt | attr("figure img", "src") === "compass.jpg" && attr("figure img", "alt") === "An old brass compass with a cracked glass face"
