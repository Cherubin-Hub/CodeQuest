## Text input
```jsx
const [title, setTitle] = useState("");
<input value={title} onChange={(e) => setTitle(e.target.value)} />
```

## Checkbox
```jsx
const [done, setDone] = useState(false);
<input
  type="checkbox"
  checked={done}
  onChange={(e) => setDone(e.target.checked)}
/>
```

## Select
```jsx
const [genre, setGenre] = useState("jazz");
<select value={genre} onChange={(e) => setGenre(e.target.value)}>
  <option value="jazz">Jazz</option>
  <option value="rock">Rock</option>
</select>
```

## Submit
```jsx
function handleSubmit(e) {
  e.preventDefault();          // no page reload
  if (title.trim() === "") return;
  setSaved(title);
  setTitle("");                // clears the input
}
<form onSubmit={handleSubmit}>...</form>
```

## Cheat table
| Control | Controlled by | Read in onChange |
|---|---|---|
| `<input>` / `<textarea>` | `value` | `e.target.value` |
| `<select>` | `value` | `e.target.value` |
| `<input type="checkbox">` | `checked` | `e.target.checked` |

## Labels and validation feedback
Associate visible labels with input ids using `htmlFor`. Preserve invalid input, explain the error, and link it with `aria-describedby`. Use `aria-invalid` for invalid state and status/alert messages for meaningful feedback. Server validation is still required.
