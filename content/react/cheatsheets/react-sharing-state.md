## Lifting state up
Put shared state in the closest common parent, pass it down as props.
```jsx
function App() {
  const [temp, setTemp] = useState(20);
  return (
    <>
      <TempDisplay temp={temp} />
      <TempControls temp={temp} setTemp={setTemp} />
    </>
  );
}
```

## Callback props
Children report events by calling a function prop (named `on...`).
```jsx
function PetOption({ name, onSelect }) {
  return <button onClick={() => onSelect(name)}>{name}</button>;
}

<PetOption name="Mochi" onSelect={setChosen} />
```

## Derived values
Calculate from existing state during render; don't store duplicates.
```jsx
const [message, setMessage] = useState("");
const charsLeft = 40 - message.length;
const tooLong = charsLeft < 0;
const starredCount = drinks.filter((d) => d.starred).length;
```

| Data | Where it lives |
| --- | --- |
| Used by one component | that component's state |
| Used by siblings | parent's state, passed as props |
| Computable from other state | a plain variable in render |
| Child needs to change it | parent passes a callback prop |

## Derive instead of synchronize
Calculate totals and filtered collections from current props/state during rendering. Keep only the minimal source data in state. Effects synchronize external systems rather than duplicate derived render values.
