---
title: The Rules of Text
kind: theory_practice
---
=== theory
On the web you can drop words straight into a `div`. In React Native that crashes the app on a phone: **every string must live inside a `Text`**. A `View` can only hold other components.

```jsx
<View>
  Tap to start          {/* ✗ raw text in a View */}
  <Text>Tap to start</Text>  {/* ✓ */}
</View>
```

`Text` can be **nested** inside another `Text`. The inner one shares the same line and can change part of the style, like making one word bold:

```jsx
<Text numberOfLines={1}>
  <Text style={{ fontWeight: "bold" }}>Leo:</Text> Who's bringing snacks?
</Text>
```

`numberOfLines` limits how many lines the text may use. Anything longer is cut off with `…`, which is perfect for message previews in a chat list. (The `style` prop is coming in the next chapter; here an inline object is enough.)
=== task
Build a chat preview. The starter puts raw text straight into a `View`. Fix it:

- Inside the `View`, add a `Text` with `testID="message"` and `numberOfLines={2}`.
- At the start of that `Text`, nest a bold `Text` with `testID="sender"` and `style={{ fontWeight: "bold" }}` that says `Mia:`.
- After the nested `Text`, the message continues with ` See you at the climbing gym at 6!` so the whole message reads `Mia: See you at the climbing gym at 6!`.
- Below it, add a separate `Text` with `testID="time"` that says `2 min ago`.

No raw text may stay directly inside the `View`.
=== hint
`<Text testID="message" numberOfLines={2}><Text testID="sender" style={{ fontWeight: "bold" }}>Mia:</Text> See you at the climbing gym at 6!</Text>`
=== starter
import { View, Text } from "react-native";

export default function App() {
  return (
    <View>
      Mia: See you at the climbing gym at 6!
      2 min ago
    </View>
  );
}
=== solution
import { View, Text } from "react-native";

export default function App() {
  return (
    <View>
      <Text testID="message" numberOfLines={2}>
        <Text testID="sender" style={{ fontWeight: "bold" }}>Mia:</Text> See you at the climbing gym at 6!
      </Text>
      <Text testID="time">2 min ago</Text>
    </View>
  );
}
=== tests
expr | The message reads Mia: See you at the climbing gym at 6! | text(tid("message")) === "Mia: See you at the climbing gym at 6!"
expr | Mia: is a bold Text nested inside the message | !!$(tid("message") + " " + tid("sender")) && text(tid("sender")) === "Mia:" && ["bold", "700"].includes(css(tid("sender")).fontWeight)
expr | The time says 2 min ago | text(tid("time")) === "2 min ago"
code | The message is limited with numberOfLines={2} | /numberOfLines=\{2\}/
