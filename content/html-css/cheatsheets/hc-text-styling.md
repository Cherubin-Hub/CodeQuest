## Fonts
```css
body {
  font-family: Verdana, Arial, sans-serif;
}

h1 {
  font-family: "Courier New", monospace;
}
```
End every stack with a generic family: `serif`, `sans-serif`, `monospace`, `cursive`. Quote names with spaces.

## Size and weight
```css
h1 {
  font-size: 2rem;
  font-weight: 700;
}
```
| Value | Meaning |
|---|---|
| `16px` | fixed pixels |
| `1rem` | browser base size (usually 16px) |
| `400` | normal weight |
| `700` | bold |

## Alignment, lines and case
```css
h1 { text-align: center; }
a { text-decoration: none; }
.old { text-decoration: line-through; }
.label { text-transform: uppercase; }
```
| Property | Values |
|---|---|
| `text-align` | `left`, `center`, `right`, `justify` |
| `text-decoration` | `none`, `underline`, `line-through` |
| `text-transform` | `uppercase`, `lowercase`, `capitalize` |

## Spacing
```css
p {
  line-height: 1.6;
}

h2 {
  letter-spacing: 2px;
}
```
Write `line-height` without a unit. Use `letter-spacing` lightly, on short text.
