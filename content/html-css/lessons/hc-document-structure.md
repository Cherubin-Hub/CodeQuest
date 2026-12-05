---
title: The Page Skeleton
kind: theory_practice
---
=== theory
A complete HTML page always follows the same basic skeleton:

```html
<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <title>Tidepool Aquarium</title>
  </head>
  <body>
    <h1>Tidepool Aquarium</h1>
    <p>Meet the octopus at noon.</p>
  </body>
</html>
```

- `<!DOCTYPE html>` tells the browser this is a modern HTML page.
- `<html lang="en">` wraps everything. The `lang` attribute says which language the page is written in, which helps screen readers and translation tools. An **attribute** is extra information written inside an opening tag as `name="value"`.
- `<head>` holds information *about* the page. `<meta charset="utf-8">` makes letters and symbols display correctly, and `<title>` is the text shown in the browser tab.
- `<body>` holds everything visitors see.

From the next lesson on, CodeQuest's Preview fills in this skeleton for you, so most lessons only show the body content.
=== task
Turn the starter into a complete page:

1. Start with `<!DOCTYPE html>`.
2. Add an `html` element with `lang="en"`.
3. Inside it, add a `head` containing `<meta charset="utf-8">` and a `title` that says `Orbit Records`.
4. Put the existing `h1` and `p` inside a `body`.
=== hint
Copy the shape of the example in the theory, then swap in the title `Orbit Records` and move the heading and paragraph into the `body`.
=== starter
<!-- Wrap this content in a full page skeleton -->
<h1>Orbit Records</h1>
<p>Vinyl from every corner of the galaxy.</p>
=== solution
<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <title>Orbit Records</title>
  </head>
  <body>
    <h1>Orbit Records</h1>
    <p>Vinyl from every corner of the galaxy.</p>
  </body>
</html>
=== tests
code | The page starts with <!DOCTYPE html> | /^\s*<!DOCTYPE html>/i
expr | The html element has lang="en" | attr("html", "lang") === "en"
code | The head has <meta charset="utf-8"> | /<meta\s+charset="?utf-8"?\s*\/?>/i
expr | The browser tab title is Orbit Records | doc.title === "Orbit Records"
code | The heading sits inside a body element | /<body>[\s\S]*<h1>Orbit Records<\/h1>[\s\S]*<\/body>/i
