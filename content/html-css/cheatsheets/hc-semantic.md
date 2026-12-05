## Page landmarks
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
</main>
<footer>
  <p>Open Friday nights</p>
</footer>
```
| Element | Holds |
|---|---|
| `header` | Intro: site name, tagline |
| `nav` | Main navigation links |
| `main` | The page's own content (one per page) |
| `footer` | Closing info: contact, copyright |

## Inside main
```html
<article>
  <h2>Rainy Day Pancakes</h2>
  <section>
    <h3>You will need</h3>
  </section>
</article>
<aside>
  <h3>Did you know?</h3>
</aside>
```
| Element | Use for |
|---|---|
| `article` | Self-contained piece (post, recipe) |
| `section` | Themed part with a heading |
| `aside` | Related extras (tips, links) |

## Generic containers
```html
<div class="card">
  <p>Signed copy, <span class="price">£12</span></p>
</div>
```
`div` groups blocks, `span` wraps words in a line. `class` labels them for CSS. Use only when nothing semantic fits.
