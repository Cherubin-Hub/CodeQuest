---
title: Wrapping with children
kind: theory_practice
---
=== theory
Many apps reuse the same "frame" around different content: a card, a panel, a bubble. Anything you put **between** a component's opening and closing tags arrives in a special prop called `children`:

```jsx
function Bubble({ children }) {
  return <View style={styles.bubble}>{children}</View>;
}

<Bubble>
  <Text>See you at 7? 🍕</Text>
</Bubble>
```

`Bubble` doesn't know or care what's inside. It just draws its box and places `{children}` in it. You can mix `children` with normal props too, for example a `title` that the frame shows above the content.

Because children often contain text, the caller wraps it in `Text`. The frame itself only needs a `View`.
=== task
Finish the `Card` component for a pet app. It receives a `title` prop and `children`. It should return a `View` with `testID="card"` and `style={styles.card}` that contains, in order:

1. a `Text` with `testID="cardTitle"` and `style={styles.title}` showing the `title`
2. the `children`

Don't change `App`: it already uses two cards with content inside.
=== hint
Use `function Card({ title, children })` and put `{children}` after the title `Text`.
=== starter
import { View, Text, StyleSheet } from "react-native";

function Card() {
  // Show the title, then the children
  return <View testID="card" style={styles.card} />;
}

export default function App() {
  return (
    <View style={styles.screen}>
      <Card title="Biscuit">
        <Text testID="petInfo">🐶 Beagle, 3 years old</Text>
      </Card>
      <Card title="Mochi">
        <Text testID="petInfo">🐱 Loves sunny windowsills</Text>
      </Card>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { padding: 16, gap: 12 },
  card: { padding: 16, borderRadius: 12, backgroundColor: "#fef3c7" },
  title: { fontSize: 18, fontWeight: "700" },
});
=== solution
import { View, Text, StyleSheet } from "react-native";

function Card({ title, children }) {
  return (
    <View testID="card" style={styles.card}>
      <Text testID="cardTitle" style={styles.title}>
        {title}
      </Text>
      {children}
    </View>
  );
}

export default function App() {
  return (
    <View style={styles.screen}>
      <Card title="Biscuit">
        <Text testID="petInfo">🐶 Beagle, 3 years old</Text>
      </Card>
      <Card title="Mochi">
        <Text testID="petInfo">🐱 Loves sunny windowsills</Text>
      </Card>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { padding: 16, gap: 12 },
  card: { padding: 16, borderRadius: 12, backgroundColor: "#fef3c7" },
  title: { fontSize: 18, fontWeight: "700" },
});
=== tests
expr | Each card shows its title | text($$(tid("cardTitle"))[0]) === "Biscuit" && text($$(tid("cardTitle"))[1]) === "Mochi"
expr | The children appear inside the cards | $$(tid("card") + " " + tid("petInfo")).length === 2 && text($$(tid("card"))[1]) === "Mochi🐱 Loves sunny windowsills"
expr | The title comes from the prop | (await render(Card, { title: "Pickles" }), text(tid("cardTitle")) === "Pickles")
code | Renders {children} | /\{\s*children\s*\}/
