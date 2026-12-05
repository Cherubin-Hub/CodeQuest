## A CSS rule
```html
<style>
  h1 {
    color: teal;
  }
</style>
```
`h1` is the **selector**; `color: teal;` is a **declaration** (property: value;).

## Selectors
```css
p { }          /* every p */
h1, h2 { }     /* every h1 and every h2 */
.sale { }      /* class="sale" */
#footer { }    /* id="footer" */
```
| Selector | Matches |
|---|---|
| `p` | all `p` elements |
| `.name` | elements with that class |
| `#name` | the one element with that id |
| `a, b` | everything matching `a` or `b` |

One element can have several classes: `class="card featured"`. Prefer classes over ids for styling.

## Colors
```css
.banner {
  color: white;
  background-color: #1e3a8a;
}
```
| Format | Example |
|---|---|
| Named | `tomato` |
| Hex | `#ff6347` |
| RGB | `rgb(255, 99, 71)` |

Keep strong contrast between text and background.

## Inline styles
```html
<p style="color: navy; background-color: lavender;">One-off note</p>
```
Works on one element only. A `<style>` block is usually better.
