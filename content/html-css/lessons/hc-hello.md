---
title: Hello, Web Page!
kind: theory_practice
---
=== theory
Every website you have ever visited is built from **HTML**. HTML describes *what* is on a page: a heading here, a paragraph there, a picture below. Your browser reads it and draws the page.

HTML uses **tags** written in angle brackets. Most tags come in pairs, an opening tag and a closing tag with a `/`:

```html
<h1>Welcome to Moonbase Café</h1>
<p>Fresh coffee, served in zero gravity.</p>
```

- `<h1>` is the main heading of the page, shown big and bold.
- `<p>` is a paragraph of normal text.

The text between the tags is what visitors see. Look at the **Preview** tab: it shows your page and updates as you type.
=== task
Add an `h1` heading that says `Hello, web!` above the paragraph.
=== hint
Type `<h1>Hello, web!</h1>` on the line above the `<p>`.
=== starter
<!-- Add your h1 heading on the next line -->

<p>This is my very first web page.</p>
=== solution
<h1>Hello, web!</h1>
<p>This is my very first web page.</p>
=== tests
expr | The page has an h1 heading | count("h1") === 1
expr | The heading says Hello, web! | text("h1") === "Hello, web!"
expr | The heading comes before the paragraph | !!$("h1 + p")
expr | The paragraph is still there | text("p") === "This is my very first web page."
