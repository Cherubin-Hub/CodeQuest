## Links
```html
<a href="https://example.com/games">Browse our puzzle games</a>
```
Link text should make sense on its own. No "click here".

## Link destinations
```html
<a href="https://example.com/ferries" target="_blank" rel="noopener">Ferry times</a>
<a href="#food">Skip to local food</a>
<a href="mailto:hello@example.com">Email us</a>

<h2 id="food">Local food</h2>
```
| href / attribute | Does |
|---|---|
| `target="_blank"` | Opens a new tab (add `rel="noopener"`) |
| `#id` | Jumps to the element with that `id` |
| `mailto:` | Starts an email |

## Images
```html
<img src="red-kite.jpg" alt="A red kite over a valley" width="200" height="120">
```
| Attribute | Purpose |
|---|---|
| `src` | Image address |
| `alt` | Text description |
| `width` / `height` | Size in pixels, reserves space |

## Decorative images
```html
<img src="swirl.png" alt="">
```
Empty `alt=""` = skip it. Never leave `alt` out.

## Figure and caption
```html
<figure>
  <img src="lighthouse.jpg" alt="A white lighthouse at sunset">
  <figcaption>Gull Rock Lighthouse</figcaption>
</figure>
```
