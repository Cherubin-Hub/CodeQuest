---
title: Navigation and Main
kind: theory_practice
---
=== theory
Two more landmarks help visitors find their way around:

- `<nav>` wraps the main links for moving around a site. The links usually go in a `<ul>`, because a menu really is a list of choices.
- `<main>` wraps the main content of the page, the part that is unique to it. Use **one** `<main>` per page, and keep the header and footer outside it.

```html
<header>
  <h1>Starlight Observatory</h1>
  <nav>
    <ul>
      <li><a href="https://example.com/">Home</a></li>
      <li><a href="https://example.com/shows">Sky shows</a></li>
    </ul>
  </nav>
</header>

<main>
  <h2>Tonight's sky</h2>
  <p>Jupiter rises at 9pm in the east.</p>
</main>
```

Screen readers offer a shortcut to "skip to main content", which only works when there is a `<main>` to jump to. Not every group of links needs a `<nav>`: save it for the important ones.
=== task
1. Inside the `header`, wrap the list of links in a `nav` element.
2. Wrap the `h2` and the paragraph below the header in a `main` element.
=== hint
The `nav` goes around the whole `<ul>...</ul>`, inside the header. The `main` starts after `</header>`.
=== starter
<header>
  <h1>Pixel Forge Games</h1>
  <!-- Wrap this list in a nav -->
  <ul>
    <li><a href="https://example.com/">Home</a></li>
    <li><a href="https://example.com/games">Our games</a></li>
    <li><a href="https://example.com/jobs">Jobs</a></li>
  </ul>
</header>

<!-- Wrap the heading and paragraph in main -->
<h2>Coming soon: Tiny Knights</h2>
<p>A pocket-sized adventure with very brave, very small heroes.</p>
=== solution
<header>
  <h1>Pixel Forge Games</h1>
  <nav>
    <ul>
      <li><a href="https://example.com/">Home</a></li>
      <li><a href="https://example.com/games">Our games</a></li>
      <li><a href="https://example.com/jobs">Jobs</a></li>
    </ul>
  </nav>
</header>

<main>
  <h2>Coming soon: Tiny Knights</h2>
  <p>A pocket-sized adventure with very brave, very small heroes.</p>
</main>
=== tests
expr | The nav is inside the header | count("nav") === 1 && !!$("header > nav")
expr | The nav holds the list of three links | count("nav > ul > li > a") === 3
expr | There is one main with the h2 and paragraph | count("main") === 1 && text("main > h2") === "Coming soon: Tiny Knights" && !!$("main > p")
expr | The header is not inside main | !$("main header") && !$("main nav")
