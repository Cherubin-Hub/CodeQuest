## Pressable
```jsx
<Pressable onPress={() => console.log("Tapped!")} style={styles.button}>
  <Text>Tap me</Text>
</Pressable>
```
Use `onPress`, not `onClick`. Style it like a `View`, label it with a `Text`.

## Button
```jsx
<Button title="Save" color="#16a34a" onPress={save} />
<Button title="Delete" disabled onPress={remove} />
```
| Prop | What it does |
|---|---|
| `title` | The label (no children) |
| `onPress` | Runs on press |
| `color` | Main color |
| `disabled` | Greys out, ignores presses |

## TouchableOpacity
```jsx
<TouchableOpacity activeOpacity={0.6} onPress={play} style={styles.play}>
  <Text>▶ Play</Text>
</TouchableOpacity>
```
Fades while pressed. `activeOpacity` is how faint it gets (default `0.2`).

## Which one?
| Component | Best for |
|---|---|
| `Button` | Quick standard buttons |
| `TouchableOpacity` | Custom buttons with a fade |
| `Pressable` | Full control over touch and style |

## Passing arguments
```jsx
<Pressable onPress={() => pick("blue")}>...</Pressable>
<Pressable onPress={refresh}>...</Pressable>
```
| Code | When it runs |
|---|---|
| `onPress={() => pick("blue")}` | On press |
| `onPress={pick("blue")}` | Right away, during render (bug!) |

## Function props
```jsx
function PadButton({ label, onPress }) {
  return (
    <Pressable onPress={onPress}>
      <Text>{label}</Text>
    </Pressable>
  );
}
```
