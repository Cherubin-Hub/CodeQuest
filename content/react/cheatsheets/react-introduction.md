## A component
```jsx
function App() {
  return <h1>Ready, player one!</h1>;
}
```
A function with a **Capital** name that returns JSX. `App` is drawn in the Preview.

## Multi-line JSX
```jsx
function App() {
  return (
    <div>
      <h2>Daily Quest</h2>
      <p>Feed the dragon.</p>
    </div>
  );
}
```
Wrap multi-line JSX in `( )` after `return`.

## One parent element
```jsx
return (
  <>
    <h2>Base Camp</h2>
    <p>Supplies: 12</p>
  </>
);
```
| Wrapper | Adds a tag to the page? |
|---|---|
| `<div>...</div>` | Yes |
| `<>...</>` (fragment) | No |

## Close every tag
```jsx
<p>Text</p>     → opening + closing tag
<br />          → empty tag closes itself
```
