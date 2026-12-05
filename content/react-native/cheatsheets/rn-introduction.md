## An App component
```jsx
import { View, Text } from "react-native";

export default function App() {
  return (
    <View>
      <Text>Ready for liftoff!</Text>
    </View>
  );
}
```
`App` is drawn on the phone in the **Preview** tab (via react-native-web).

## HTML to core components
| Web | React Native |
|---|---|
| `div` | `View` |
| `p`, `span`, `h1` | `Text` |
| `img` | `Image` |
| `input` | `TextInput` |
| `button` | `Pressable` / `Button` |
| scrolling page | `ScrollView` |

## All text inside Text
```jsx
<View>
  <Text>Steps today: 9,120</Text>
</View>
```
A raw string directly inside a `View` crashes on a phone.

## Nested Text
```jsx
<Text>
  <Text style={{ fontWeight: "bold" }}>Sam:</Text> Running late!
</Text>
```
Inner `Text` stays on the same line and inherits the outer style.

## Limit lines
```jsx
<Text numberOfLines={1}>A very long message preview that gets cut…</Text>
```
| Prop | Effect |
|---|---|
| `numberOfLines={1}` | one line, then `…` |
| `numberOfLines={2}` | two lines, then `…` |
