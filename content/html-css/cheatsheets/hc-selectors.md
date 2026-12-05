## Combinators
```css
.menu a { }      /* any a inside .menu */
.menu > a { }    /* a directly inside .menu */
h2 + p { }       /* the p right after an h2 */
```
| Symbol | Means |
|---|---|
| space | somewhere inside |
| `>` | directly inside (child) |
| `+` | right after (adjacent sibling) |

## Pseudo-classes
```css
a:hover { color: #6d28d9; }
input:focus { outline: 3px solid #6d28d9; }
li:first-child { font-weight: bold; }
li:last-child { border-bottom: none; }
tr:nth-child(odd) { background-color: #f8fafc; }
```
One colon, no space before it. `:nth-child(even)` picks 2, 4, 6...

## Pseudo-elements
```css
.tip::before {
  content: "Tip: ";
}

.temp::after {
  content: "°C";
}

.intro::first-letter {
  font-size: 2rem;
}
```
Two colons. `::before` and `::after` need `content`. Keep important text in the HTML.

## Specificity
| Selector | Strength |
|---|---|
| `p` | type: weakest |
| `.note`, `:hover` | class: stronger |
| `#news` | id: strongest |

```css
#dates p { color: gray; }         /* id + type */
#dates .sold-out { color: red; }  /* id + class: wins */
```
Same strength? The later rule wins. Avoid `!important`; use a more specific selector.
