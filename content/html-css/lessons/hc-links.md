---
title: Links
kind: theory_practice
---
=== theory
Links are what make the web a *web*. A link uses the `<a>` element (short for "anchor"), and its `href` attribute holds the address to go to:

```html
<p>New this week: <a href="https://example.com/puzzle-games">Browse our puzzle games</a></p>
```

The text between `<a>` and `</a>` is what visitors click. In the Preview, links show up blue and underlined.

Write link text that makes sense **on its own**. Many people using screen readers jump from link to link, hearing only the link text. A list of "click here, click here, click here" tells them nothing, while "Browse our puzzle games" says exactly where the link goes. It also helps search engines understand your pages.

A link sits inside other text, so it usually lives inside a paragraph or a list item.
=== task
The forecast page has a vague link. Change the paragraph so it reads `Rain is likely this weekend. Read the 7-day forecast`, where `Read the 7-day forecast` is a link to `https://example.com/forecast`. Remove the words `click here` completely.
=== hint
The finished paragraph: `<p>Rain is likely this weekend. <a href="https://example.com/forecast">Read the 7-day forecast</a></p>`
=== starter
<h1>Puddle Point Weather</h1>
<!-- Give this link a real address and clear link text -->
<p>Rain is likely this weekend. To see the 7-day forecast, <a href="">click here</a>.</p>
=== solution
<h1>Puddle Point Weather</h1>
<p>Rain is likely this weekend. <a href="https://example.com/forecast">Read the 7-day forecast</a></p>
=== tests
expr | The link goes to https://example.com/forecast | count("a") === 1 && attr("a", "href") === "https://example.com/forecast"
expr | The link text is Read the 7-day forecast | text("a") === "Read the 7-day forecast"
expr | The link is inside the paragraph | !!$("p > a") && text("p") === "Rain is likely this weekend. Read the 7-day forecast"
nocode | The words click here are gone | /click here/i
