## The four layers
```css
.box {
  padding: 16px;
  border: 2px solid gray;
  margin: 24px;
}
```
Content → padding (inside) → border → margin (outside).

## Block and inline
| `display` | Behaves like |
|---|---|
| `block` | own line, full width (`div`, `p`, `h1`) |
| `inline` | inside a line of text (`span`, `a`) |
| `inline-block` | in the line, but takes padding like a box |

## Padding and margin values
| Value | Sides |
|---|---|
| `10px` | all four |
| `10px 20px` | top/bottom, left/right |
| `5px 10px 15px 20px` | top, right, bottom, left |

Single sides: `padding-left`, `margin-top`, and so on.

## Centering a box
```css
.page {
  width: 600px;
  margin: 0 auto;
}
```

## Borders and corners
```css
.card {
  border: 2px dashed tomato;
  border-radius: 12px;
}

.avatar {
  border-radius: 50%;
}
```
Border order: width, style, color. `50%` on a square makes a circle.

## Width and box-sizing
```css
* {
  box-sizing: border-box;
}

.panel {
  width: 100%;
  max-width: 480px;
}
```
`border-box` makes `width` include padding and border.
