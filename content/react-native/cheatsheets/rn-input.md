## Controlled TextInput
```jsx
const [city, setCity] = useState("");

<TextInput value={city} onChangeText={setCity} style={styles.input} />
<Text>Searching: {city}</Text>
```
`onChangeText` gives you the **string**. There is no `e.target.value` in React Native.

| Web React | React Native |
|---|---|
| `<input>` | `<TextInput>` |
| `onChange={(e) => set(e.target.value)}` | `onChangeText={set}` |
| form submit | `onSubmitEditing` |

## Handy props
```jsx
<TextInput placeholder="Email" keyboardType="email-address" autoCapitalize="none" />
<TextInput placeholder="PIN" secureTextEntry maxLength={4} />
<TextInput placeholder="Notes" multiline />
```
| Prop | Effect |
|---|---|
| `placeholder` | grey hint while empty |
| `maxLength` | character limit |
| `secureTextEntry` | hides text (passwords) |
| `multiline` | several lines |
| `keyboardType` | `"numeric"`, `"email-address"`, `"phone-pad"`, `"decimal-pad"` |
| `autoCapitalize` | `"none"`, `"sentences"`, `"words"`, `"characters"` |

A plain `TextInput` has no border: add `borderWidth` and `padding`.

## Send and clear
```jsx
function send() {
  setLastSent(draft);
  setDraft("");
}

<TextInput value={draft} onChangeText={setDraft} onSubmitEditing={send} />
<Button title="Send" onPress={send} />
```

## Validation
```jsx
const clean = name.trim();
const tooShort = clean.length > 0 && clean.length < 3;

{tooShort && <Text style={styles.error}>Too short</Text>}
<Button title="Save" disabled={clean.length < 3} onPress={save} />
```
Compute checks from state each render; `disabled` ignores presses.

## Numbers from text
```jsx
const value = Number(amount);
const ok = value > 0;
total.toFixed(2);
```
`Number("abc")` is `NaN`, and `NaN > 0` is `false`.
