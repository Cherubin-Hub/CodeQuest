---
title: Tags and Elements
kind: theory_practice
---
=== theory
An **element** is an opening tag, its content and a closing tag, all together:

```html
<p>Fresh sourdough every morning.</p>
```

Elements can sit **inside** other elements. This is called nesting. The rule is simple: close the inner element before you close the outer one, like boxes packed inside boxes.

Some elements have no content at all, so they have no closing tag. These are **void elements**. Two you will meet often are `<br>` (a line break) and `<img>` (an image).

You can also leave notes for yourself with an **HTML comment**. The browser ignores everything between `<!--` and `-->`, so comments never appear in the Preview:

```html
<!-- Weekend hours change in summer -->
<p>Mon to Fri: 7am to 6pm<br>Sat: 8am to 2pm</p>
```

Notice how the `<br>` splits the paragraph onto two lines in the Preview.
=== task
1. On the empty line above the paragraph, add an HTML comment that says `Opening hours`, written as `<!-- Opening hours -->`.
2. Inside the paragraph, put a `<br>` right after `6pm` so `Sat: 8am to 2pm` moves to its own line.
=== hint
A comment looks like `<!-- Opening hours -->`. The break goes between `6pm` and `Sat`: `6pm<br>Sat`.
=== starter
<h1>Crumb and Co. Bakery</h1>
<!-- Add your comment on the next line, then add a <br> inside the paragraph -->

<p>Mon to Fri: 7am to 6pm Sat: 8am to 2pm</p>
=== solution
<h1>Crumb and Co. Bakery</h1>
<!-- Opening hours -->
<p>Mon to Fri: 7am to 6pm<br>Sat: 8am to 2pm</p>
=== tests
code | There is a comment that says Opening hours | /<!--\s*Opening hours\s*-->/
expr | The paragraph contains one line break | count("p br") === 1
code | The break comes right after 6pm | /6pm\s*<br\s*\/?>\s*Sat/i
expr | The heading is unchanged | text("h1") === "Crumb and Co. Bakery"
