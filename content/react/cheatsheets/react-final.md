## Sort a copy, never the state
```jsx
const ranked = [...players].sort((a, b) => b.score - a.score); // highest first
const leader = ranked[0];
```

## Clamp a value
```jsx
Math.max(0, score - 1);                  // never below 0
```

## Live search
```jsx
const [query, setQuery] = useState("");
const shown = items.filter((x) =>
  x.toLowerCase().includes(query.toLowerCase())
);
```

## Empty-result message
```jsx
{shown.length === 0 ? <p>Nothing found.</p> : <ul>{/* ... */}</ul>}
```

## Multi-step form
```jsx
const [step, setStep] = useState(1);

{step === 1 && <input value={name} onChange={(e) => setName(e.target.value)} />}
{step === 2 && <select value={pick} onChange={(e) => setPick(e.target.value)}>...</select>}
{step > 1 && <button onClick={() => setStep(step - 1)}>Back</button>}
{step < 3 && <button disabled={name.trim() === ""} onClick={() => setStep(step + 1)}>Next</button>}
```

## Checklist
| Need | Tool |
| --- | --- |
| value changes over time | `useState` |
| value computable from state | derive it during render |
| update one item | `map` + spread |
| remove items | `filter` |
| outside-world work | `useEffect` |
