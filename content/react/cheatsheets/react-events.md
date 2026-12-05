## Click handler
```jsx
<button onClick={() => console.log("Hi!")}>Wave</button>
```

## Named handler
```jsx
function App() {
  function handleSave() {
    console.log("Saved");
  }
  return <button onClick={handleSave}>Save</button>;
}
```

## Pass the function, don't call it
| Write | What happens |
|---|---|
| `onClick={handleSave}` | runs on every click |
| `onClick={handleSave()}` | runs once while drawing, clicks do nothing |
| `onClick={() => pick("red")}` | runs `pick("red")` on click |

## The event object
```jsx
<input onChange={(e) => console.log(e.target.value)} />
```

## Stop a form reload
```jsx
function handleSubmit(e) {
  e.preventDefault();
}
<form onSubmit={handleSubmit}>...</form>
```

## Common events
| Prop | Fires when |
|---|---|
| `onClick` | element is clicked |
| `onChange` | input value changes (every keystroke) |
| `onSubmit` | form is submitted (Enter or button) |
