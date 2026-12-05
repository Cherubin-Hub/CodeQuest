---
title: A Tour of Core Components
kind: theory_practice
---
=== theory
React Native has no HTML. There is no `div`, `p` or `button`, because a phone screen isn't a web page. Instead you import **core components** from `"react-native"`, and each one becomes a real native element on iPhone and Android.

| Web habit | React Native |
|---|---|
| `div` | `View` |
| `p`, `span`, `h1` | `Text` |
| `img` | `Image` |
| `input` | `TextInput` |
| `button` | `Pressable` or `Button` |
| a scrolling page | `ScrollView` |

```jsx
import { View, Text } from "react-native";

export default function App() {
  return (
    <View>
      <Text>Morning run</Text>
      <Text>5.2 km in 28 min</Text>
    </View>
  );
}
```

You'll meet each of these in later chapters. For now, the two you use everywhere are `View` (a box that groups things) and `Text` (anything readable). Notice that headings and paragraphs are both just `Text`: size and weight come from styles, not from the tag.
=== task
The starter is a weather card written with web habits. Rewrite it with React Native components:

- Replace the outer `div` with a `View` that has `testID="card"`.
- Replace the `h1`, `p` and `span` with three `Text` components with these testIDs and texts, in this order:
  - `testID="city"`: `Lisbon`
  - `testID="temp"`: `21°C`
  - `testID="sky"`: `Sunny with a light breeze`
- Import `View` and `Text` from `"react-native"`. No HTML tags may remain.
=== hint
Every `div` becomes `<View>` and every `h1`/`p`/`span` becomes `<Text>`. Move each `testID` onto the new component.
=== starter
import { View, Text } from "react-native";

export default function App() {
  return (
    <div testID="card">
      <h1 testID="city">Lisbon</h1>
      <p testID="temp">21°C</p>
      <span testID="sky">Sunny with a light breeze</span>
    </div>
  );
}
=== solution
import { View, Text } from "react-native";

export default function App() {
  return (
    <View testID="card">
      <Text testID="city">Lisbon</Text>
      <Text testID="temp">21°C</Text>
      <Text testID="sky">Sunny with a light breeze</Text>
    </View>
  );
}
=== tests
nocode | No HTML tags left | /<\/?(div|h1|p|span)\b/
code | Uses View and Text | /<View\b[\s\S]*<Text\b/
expr | The card shows the city, temperature and sky | text(tid("city")) === "Lisbon" && text(tid("temp")) === "21°C" && text(tid("sky")) === "Sunny with a light breeze"
expr | All three texts are inside the card | text(tid("card")) === "Lisbon21°CSunny with a light breeze" || text(tid("card")) === "Lisbon 21°C Sunny with a light breeze"
