## Headings as an outline
```html
<h1>Hiking Guide</h1>
<h2>Easy trails</h2>
<h3>Willow Loop</h3>
```
One `h1` per page. Go down one level at a time. Pick by meaning, not size.

## Paragraphs, breaks and rules
```html
<p>Fern and Stone<br>3 Greenhouse Row</p>
<hr>
<p>Workshops on Sundays.</p>
```
| Tag | Use for |
|---|---|
| `<p>` | A paragraph |
| `<br>` | Line break inside text (address, poem) |
| `<hr>` | Change of topic |

## Inline text meaning
| Tag | Meaning |
|---|---|
| `<strong>` | Important |
| `<em>` | Stressed |
| `<mark>` | Highlighted |
| `<small>` | Fine print |
| `<code>` | Computer code |

Prefer `strong`/`em` over `b`/`i`.

## Lists
```html
<ul>
  <li>Water bottle</li>
  <li>Trail map</li>
</ul>
<ol start="3">
  <li>Third step</li>
</ol>
```
`ul` = bullets, `ol` = numbers. `reversed` counts down.

## Nested lists
```html
<ul>
  <li>Hot drinks
    <ul>
      <li>Chai latte</li>
    </ul>
  </li>
</ul>
```
The inner list goes inside the `li`, before `</li>`.
