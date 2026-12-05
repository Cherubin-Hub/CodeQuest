## Grid container
```css
.menu {
  display: grid;
  grid-template-columns: 140px 240px 80px;
}
```
Children fill the cells left to right, then wrap to a new row.

## fr and repeat()
```css
.split {
  display: grid;
  grid-template-columns: 2fr 1fr;
}

.gallery {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
}
```
| Value | Means |
|---|---|
| `1fr` | one share of the free space |
| `2fr 1fr` | first column twice as wide |
| `repeat(3, 1fr)` | `1fr 1fr 1fr` |

## Gap and spanning
```css
.board {
  gap: 12px;
}

.wide {
  grid-column: span 2;
}

.full {
  grid-column: 1 / -1;
}
```
Column lines are numbered from 1; `-1` is the last line.

## Template areas
```css
.page {
  display: grid;
  grid-template-columns: 200px 1fr;
  grid-template-areas:
    "header header"
    "sidebar content"
    "footer footer";
}

aside {
  grid-area: sidebar;
}
```
One string per row, one word per column. Repeat a name to span.
