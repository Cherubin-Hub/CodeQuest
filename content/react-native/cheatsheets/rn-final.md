## Update items in a state array
```jsx
setItems([...items, { id: String(nextId), name, done: false }]);
setItems(items.map((it) => (it.id === id ? { ...it, done: !it.done } : it)));
setItems(items.filter((it) => !it.done));
```
| Goal | Method |
|---|---|
| add | `[...items, newItem]` |
| change one | `map` + spread |
| remove some | `filter` |
| count | `filter(...).length` |

## Ignore empty input
```jsx
const name = text.trim();
if (!name) return;
```

## Quiz flow
```jsx
const [index, setIndex] = useState(0);
const [picked, setPicked] = useState(null);
const [finished, setFinished] = useState(false);

function next() {
  setPicked(null);
  if (index + 1 < questions.length) setIndex(index + 1);
  else setFinished(true);
}
```

## Numbers from a TextInput
```jsx
const amount = parseFloat(bill) || 0;
const each = (amount * (1 + tip / 100)) / people;
<Text>${each.toFixed(2)}</Text>
```
`TextInput` gives a **string**; `|| 0` turns `NaN` into `0`.

## Selected button and minimum value
```jsx
<Pressable style={[styles.tip, tip === 15 && styles.tipSelected]} />
setPeople(Math.max(1, people - 1));
```
