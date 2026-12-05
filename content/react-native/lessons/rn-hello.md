---
title: Hello, React Native!
kind: theory_practice
---
=== theory
**React Native** lets you build real phone apps for iPhone and Android with the React you already know. You still write components, props and state, but instead of HTML tags you use **core components** that turn into native screen elements:

```jsx
import { View, Text } from "react-native";

export default function App() {
  return (
    <View>
      <Text>Welcome aboard, captain!</Text>
    </View>
  );
}
```

- `View` is a box that holds other things (like a `div`).
- `Text` shows text. On a phone, **every** piece of text must be inside a `Text`.

In CodeQuest your `App` appears on a phone screen in the **Preview** tab. It runs on the web with **react-native-web**, which draws the same components in a browser.
=== task
Make `App` return a `View` with a `Text` inside that says `Hello, React Native!`. Import both components from `"react-native"`.
=== hint
Add `Text` to the import, then put `<Text>Hello, React Native!</Text>` between `<View>` and `</View>`.
=== starter
import { View } from "react-native";

export default function App() {
  return (
    <View>
      {/* Add a Text here */}
    </View>
  );
}
=== solution
import { View, Text } from "react-native";

export default function App() {
  return (
    <View>
      <Text>Hello, React Native!</Text>
    </View>
  );
}
=== tests
code | Imports Text from react-native | /import\s*\{[^}]*\bText\b[^}]*\}\s*from\s*["']react-native["']/
code | Uses a Text component | /<Text\b/
expr | The screen says Hello, React Native! | text() === "Hello, React Native!"
