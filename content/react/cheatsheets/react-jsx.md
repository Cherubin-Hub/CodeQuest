## Curly braces
```jsx
const hero = "Nova";
const level = 4;

<p>Level {level}</p>          → Level 4
<p>Next: {level + 1}</p>      → Next: 5
<p>{hero.toUpperCase()}</p>   → NOVA
```
Any expression works inside `{ }`; statements like `if` and `for` don't.

## Attributes
```jsx
<p className="tip">Hydrate!</p>     → className, not class
<img src={cover} alt={album} />    → values from variables
```
| Write | Gives |
|---|---|
| `alt="Fern"` | the text `Fern` |
| `alt={plant}` | the value of `plant` |
| `alt="{plant}"` | the text `{plant}` (oops) |

## Inline styles
```jsx
<h2 style={{ color: "teal", fontSize: "24px" }}>Menu</h2>

const box = { backgroundColor: "gold", padding: "8px" };
<div style={box}>Prize</div>
```
| CSS | JSX |
|---|---|
| `font-size` | `fontSize` |
| `background-color` | `backgroundColor` |
| `text-align` | `textAlign` |

## Self-closing tags
```jsx
<img src="cat.png" alt="Cat" />
<br />
<input placeholder="Name" />
```

## Comments
```jsx
<div>
  {/* only this style works between tags */}
  <p>Hi</p>
</div>
```
