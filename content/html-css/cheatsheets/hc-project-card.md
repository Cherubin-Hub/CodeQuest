## Card markup
```html
<article class="card">
  <img class="avatar" src="avatar.png" alt="Avatar of Rosa" width="96" height="96">
  <h2>Rosa Delgado</h2>
  <p class="role">Pastry chef</p>
  <ul class="links">
    <li><a href="https://example.com/recipes">Recipes</a></li>
  </ul>
</article>
```
Structure first, CSS second.

## The card box
```css
.card {
  max-width: 320px;
  margin: 40px auto;
  padding: 24px;
  background-color: #fff7ed;
  border-radius: 16px;
}
```
`margin: ... auto` centers a box only when it has a width or max-width.

## Type set once on body
```css
body {
  font-family: "Trebuchet MS", Arial, sans-serif;
  color: #431407;
  text-align: center;
}
```
Children inherit font and color from `body`.

## Links as pill buttons
```css
.links {
  list-style: none;
  padding: 0;
}

a {
  display: inline-block;
  padding: 8px 20px;
  background-color: #c2410c;
  color: #ffffff;
  text-decoration: none;
  border-radius: 999px;
}

a:hover {
  background-color: #9a3412;
}
```
| Declaration | Effect |
|---|---|
| `list-style: none` | hides the bullets |
| `border-radius: 999px` | fully round ends |
| `a:hover` | applies only while the mouse is over the link |
