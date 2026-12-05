---
title: Header and Footer
kind: theory_practice
---
=== theory
So far your pages have been a flat stack of headings and paragraphs. **Semantic** elements group that content into meaningful areas, so browsers, search engines and screen readers know what each part is for.

Two of the most common areas:

- `<header>` holds the introduction at the top: usually the site name or logo, maybe a tagline.
- `<footer>` holds the closing details at the bottom: contact info, copyright, small links.

```html
<header>
  <h1>Pinecone Puzzle Club</h1>
  <p>Jigsaws, riddles and good company.</p>
</header>

<p>This week: a 2000-piece starry night.</p>

<footer>
  <p>Meets Thursdays at the library, room 4.</p>
</footer>
```

These elements look plain in the Preview, as they add no style of their own. Their value is in the meaning, and they give you handy hooks for styling with CSS later. Screen reader users can even jump straight to them.
=== task
1. Wrap the `h1` and the tagline paragraph `Racing on the river since 1998.` in a `header`.
2. Wrap the last paragraph, `Harbour Rowing Club, Dock Road`, in a `footer`.

The news paragraph in the middle stays outside both.
=== hint
Put `<header>` above the `h1` and `</header>` after the tagline. Do the same with `<footer>` around the last paragraph.
=== starter
<!-- Group the top part in a header and the last part in a footer -->
<h1>Harbour Rowing Club</h1>
<p>Racing on the river since 1998.</p>

<p>Beginner sessions start again on 3 March. All ages welcome!</p>

<p>Harbour Rowing Club, Dock Road</p>
=== solution
<header>
  <h1>Harbour Rowing Club</h1>
  <p>Racing on the river since 1998.</p>
</header>

<p>Beginner sessions start again on 3 March. All ages welcome!</p>

<footer>
  <p>Harbour Rowing Club, Dock Road</p>
</footer>
=== tests
expr | The h1 is inside a header | count("header") === 1 && text("header > h1") === "Harbour Rowing Club"
expr | The tagline is inside the header | text("header > p") === "Racing on the river since 1998."
expr | The last paragraph is inside a footer | count("footer") === 1 && text("footer > p") === "Harbour Rowing Club, Dock Road"
expr | The news paragraph stays between them | !!$("header + p + footer") && text("header + p") === "Beginner sessions start again on 3 March. All ages welcome!"
