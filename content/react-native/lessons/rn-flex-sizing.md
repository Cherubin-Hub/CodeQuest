---
title: Sharing Space with flex
kind: theory_practice
---
=== theory
`flex` is a number that says how much of the **free space** along the main axis a child should take.

- `flex: 1` on a single child: it grows to fill everything that's left.
- Several children with `flex`: the space is split by their numbers. `flex: 1` and `flex: 2` share it 1:2, so the second gets two thirds.

```jsx
<View style={{ flex: 1 }}>                    {/* the whole screen */}
  <View style={{ flex: 3, backgroundColor: "#bae6fd" }} /> {/* 3 parts */}
  <View style={{ flex: 1, backgroundColor: "#fef08a" }} /> {/* 1 part */}
</View>
```

For a child to fill the screen, its parent needs space to give, which is why app screens usually start with a root `View` that has `flex: 1`. Children without `flex` just take the size of their content.

In a row it works the same way horizontally: two buttons with `flex: 1` each become equal halves.
=== task
Build a weather screen that fills the phone:

- `screen` style on the root `View` (`testID="screen"`): `flex: 1`.
- `today` style on the `View` with `testID="today"`: `flex: 2` and `backgroundColor: "#38bdf8"`.
- `forecast` style on the `View` with `testID="forecast"`: `flex: 1` and `backgroundColor: "#e0f2fe"`.

The today panel should take two thirds of the height and the forecast one third.
=== hint
Put `flex: 2` in `today` and `flex: 1` in `forecast`. The root needs `flex: 1` too, or there is no space to share.
=== starter
import { View, Text, StyleSheet } from "react-native";

export default function App() {
  return (
    <View testID="screen">
      <View testID="today">
        <Text style={styles.big}>☀️ 24°</Text>
        <Text>Barcelona · Clear sky</Text>
      </View>
      <View testID="forecast">
        <Text>Tomorrow 🌤 22° · Saturday 🌧 18°</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  big: {
    fontSize: 48,
  },
  // Add screen, today and forecast here
});
=== solution
import { View, Text, StyleSheet } from "react-native";

export default function App() {
  return (
    <View testID="screen" style={styles.screen}>
      <View testID="today" style={styles.today}>
        <Text style={styles.big}>☀️ 24°</Text>
        <Text>Barcelona · Clear sky</Text>
      </View>
      <View testID="forecast" style={styles.forecast}>
        <Text>Tomorrow 🌤 22° · Saturday 🌧 18°</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  big: {
    fontSize: 48,
  },
  screen: {
    flex: 1,
  },
  today: {
    flex: 2,
    backgroundColor: "#38bdf8",
  },
  forecast: {
    flex: 1,
    backgroundColor: "#e0f2fe",
  },
});
=== tests
expr | The screen fills the phone with flex: 1 | styles.screen.flex === 1 && css(tid("screen")).flexGrow === "1"
expr | Today takes 2 parts and is sky blue | styles.today.flex === 2 && css(tid("today")).flexGrow === "2" && css(tid("today")).backgroundColor === "rgb(56, 189, 248)"
expr | Forecast takes 1 part and is pale blue | styles.forecast.flex === 1 && css(tid("forecast")).flexGrow === "1" && css(tid("forecast")).backgroundColor === "rgb(224, 242, 254)"
