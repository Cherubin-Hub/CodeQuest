---
title: Image Size and Decorative Images
kind: theory_practice
---
=== theory
Add `width` and `height` attributes to tell the browser how big an image is, in pixels (just the number, no `px`):

```html
<img src="comet.png" alt="A comet with a long blue tail" width="200" height="120">
```

The browser can then save the right amount of space *before* the image arrives, so the text below does not jump around while the page loads.

Some images are pure decoration, like a swirly divider line. Describing them would only add noise for screen reader users. For these, keep the `alt` attribute but leave it **empty**:

```html
<img src="swirl.png" alt="">
```

An empty `alt=""` means "skip this one". A *missing* `alt` is different: some screen readers then read out the file name instead, which is not helpful. So every image gets an `alt`, either a description or empty.
=== task
1. Give the planet image (the first `img`) `width="160"` and `height="160"`. Keep its alt text.
2. The second `img` is just a decorative divider line. Change its alt text to empty: `alt=""`.
=== hint
Add the two attributes inside the first `<img ...>` tag, and replace `Grey divider line` with nothing so it reads `alt=""`.
=== starter
<h2>Planet Spotlight</h2>
<!-- Add width and height to this image -->
<img src="data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='160' height='160'><circle cx='80' cy='80' r='48' fill='%23f59e0b'/><ellipse cx='80' cy='80' rx='74' ry='14' fill='none' stroke='%23fde68a' stroke-width='6'/></svg>" alt="A golden planet with a pale ring">
<p>This gas giant has rings made of ice and dust.</p>
<!-- This image is only decoration -->
<img src="data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='300' height='12'><rect y='4' width='300' height='4' rx='2' fill='%2394a3b8'/></svg>" alt="Grey divider line">
<p>Next week: a moon with active volcanoes.</p>
=== solution
<h2>Planet Spotlight</h2>
<img src="data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='160' height='160'><circle cx='80' cy='80' r='48' fill='%23f59e0b'/><ellipse cx='80' cy='80' rx='74' ry='14' fill='none' stroke='%23fde68a' stroke-width='6'/></svg>" alt="A golden planet with a pale ring" width="160" height="160">
<p>This gas giant has rings made of ice and dust.</p>
<img src="data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='300' height='12'><rect y='4' width='300' height='4' rx='2' fill='%2394a3b8'/></svg>" alt="">
<p>Next week: a moon with active volcanoes.</p>
=== tests
expr | The planet image is 160 wide | attr("img", "width") === "160"
expr | The planet image is 160 high | attr("img", "height") === "160"
expr | The planet keeps its alt text | attr("img", "alt") === "A golden planet with a pale ring"
expr | The divider image has an empty alt="" | count("img") === 2 && $$("img")[1].getAttribute("alt") === ""
