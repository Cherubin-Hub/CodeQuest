## Tags and elements
```html
<h1>Moonbase Café</h1>
<p>Coffee in zero gravity.</p>
```
An element = opening tag + content + closing tag (with `/`).

## Nesting
```html
<body>
  <h1>Orbit Records</h1>
</body>
```
Close the inner element before the outer one.

## Void elements
| Tag | Does |
|---|---|
| `<br>` | Line break |
| `<img>` | Image |
| `<hr>` | Topic break line |

No closing tag needed.

## Comments
```html
<!-- Notes for you, hidden in the Preview -->
```

## The page skeleton
```html
<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <title>Shown in the browser tab</title>
  </head>
  <body>
    <h1>Visible content goes here</h1>
  </body>
</html>
```
| Part | Holds |
|---|---|
| `head` | Info about the page |
| `body` | What visitors see |
