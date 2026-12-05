---
title: Mastery Challenge
kind: mastery
---
=== theory
A bike shop needs its home page tidied up. All the content is there, but it is one flat pile of elements. Use everything you learned in this chapter to give the page a clear, meaningful structure that screen readers and search engines will love.
=== task
Organise the page into these areas, in this order:

1. A `header` containing the `h1` `Gearbox Bikes` and a `nav` that wraps the list of three links.
2. A `main` containing:
   - an `article` with the `h2` `Spring tune-up special` and its paragraph,
   - then an `aside` with the `h3` `Opening hours` and its paragraph.
3. A `footer` containing the paragraph `Gearbox Bikes, 9 Chain Lane`.

Do not use any `div` elements: there is a semantic element for every part.
=== hint
The outline is `header (h1, nav > ul)`, then `main (article, aside)`, then `footer (p)`.
=== starter
<!-- Give this page a semantic structure -->
<h1>Gearbox Bikes</h1>
<ul>
  <li><a href="https://example.com/bikes">Bikes</a></li>
  <li><a href="https://example.com/repairs">Repairs</a></li>
  <li><a href="https://example.com/contact">Contact</a></li>
</ul>

<h2>Spring tune-up special</h2>
<p>Gears, brakes and tyres checked for half price all April.</p>

<h3>Opening hours</h3>
<p>Tuesday to Saturday, 9am to 5pm.</p>

<p>Gearbox Bikes, 9 Chain Lane</p>
=== solution
<header>
  <h1>Gearbox Bikes</h1>
  <nav>
    <ul>
      <li><a href="https://example.com/bikes">Bikes</a></li>
      <li><a href="https://example.com/repairs">Repairs</a></li>
      <li><a href="https://example.com/contact">Contact</a></li>
    </ul>
  </nav>
</header>

<main>
  <article>
    <h2>Spring tune-up special</h2>
    <p>Gears, brakes and tyres checked for half price all April.</p>
  </article>
  <aside>
    <h3>Opening hours</h3>
    <p>Tuesday to Saturday, 9am to 5pm.</p>
  </aside>
</main>

<footer>
  <p>Gearbox Bikes, 9 Chain Lane</p>
</footer>
=== tests
expr | The header holds the h1 and a nav with three links | text("header > h1") === "Gearbox Bikes" && count("header > nav > ul > li > a") === 3
expr | main holds an article with the special offer | count("main") === 1 && text("main > article > h2") === "Spring tune-up special" && !!$("main > article > h2 + p")
expr | An aside with Opening hours follows the article | !!$("main > article + aside") && text("main > aside > h3") === "Opening hours"
expr | The footer holds the address paragraph | text("footer > p") === "Gearbox Bikes, 9 Chain Lane"
expr | The areas come in order: header, main, footer | !!$("body > header + main + footer")
nocode | No div elements are used | /<div/i
