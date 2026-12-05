## Relative units
```css
.banner {
  height: 40vh;
}

.story {
  width: 90%;
  max-width: 40rem;
}
```
| Unit | Relative to |
|---|---|
| `%` | the parent's size |
| `rem` | the root font size (usually 16px) |
| `em` | the element's own font size |
| `vw` / `vh` | 1% of the window width / height |

## Media query (max-width)
```css
.cards {
  grid-template-columns: repeat(3, 1fr);
}

@media (max-width: 600px) {
  .cards {
    grid-template-columns: 1fr;
  }
}
```
Rules inside switch on when the window is 600px or narrower. Put them after the base rules.

## Responsive images
```css
img {
  max-width: 100%;
  height: auto;
}

.thumb {
  width: 120px;
  height: 120px;
  object-fit: cover;
}
```
| `object-fit` | Result |
|---|---|
| `cover` | fills the box, trims the edges |
| `contain` | whole image fits, may leave space |

## Mobile first
```css
.shelf {
  display: grid;
  grid-template-columns: 1fr;
}

@media (min-width: 768px) {
  .shelf {
    grid-template-columns: repeat(2, 1fr);
  }
}
```
Base styles for phones, `min-width` queries add layout for wider screens.

## Viewport meta tag
```html
<meta name="viewport" content="width=device-width, initial-scale=1">
```
Goes in the `head`. Stops phones from shrinking the page to tiny text.
