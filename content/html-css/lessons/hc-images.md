---
title: Images
kind: theory_practice
---
=== theory
The `<img>` element puts a picture on the page. It is a void element, so there is no closing tag. Two attributes do the work:

```html
<img src="red-kite.jpg" alt="A red kite gliding over a green valley">
```

- `src` (source) is the address of the image file.
- `alt` (alternative text) describes the picture in words.

Alt text matters a lot. Screen readers read it aloud to people who cannot see the image, and browsers show it when the image fails to load. Describe what is useful about the picture in a short sentence. There is no need to start with "image of", since screen readers already announce that it is an image.

In CodeQuest lessons, images often point to a file name like `red-kite.jpg` that does not exist. That is fine: the Preview shows the alt text in its place, which is a nice way to check your description.
=== task
Below the heading, add an `img` with `src="monstera.jpg"` and `alt="A monstera plant in a white pot"`.
=== hint
Write it as one tag: `<img src="..." alt="...">`, with no `</img>`.
=== starter
<h2>Plant of the Week</h2>
<!-- Add the image here -->

<p>Big, glossy leaves and happy in a shady corner.</p>
=== solution
<h2>Plant of the Week</h2>
<img src="monstera.jpg" alt="A monstera plant in a white pot">

<p>Big, glossy leaves and happy in a shady corner.</p>
=== tests
expr | There is one image | count("img") === 1
expr | The image src is monstera.jpg | attr("img", "src") === "monstera.jpg"
expr | The alt text is A monstera plant in a white pot | attr("img", "alt") === "A monstera plant in a white pot"
expr | The image sits between the heading and the paragraph | !!$("h2 + img + p")
nocode | img has no closing tag | /<\/img>/i
