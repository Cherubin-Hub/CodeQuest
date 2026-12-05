---
title: Props in React Native
kind: theory_practice
---
=== theory
Props work exactly like in web React: the parent passes values as attributes, and the component receives them in one object, usually destructured right in the parameter list.

```jsx
function BatteryLevel({ device, percent }) {
  return (
    <Text>
      {device}: {percent}%
    </Text>
  );
}

<BatteryLevel device="Phone" percent={82} />
<BatteryLevel device="Watch" percent={40} />
```

Strings can be passed in quotes; numbers, booleans, arrays and objects go inside `{ }`. One component plus different props gives you a whole list of rows that all look the same but show different data.

Remember the React Native rule: the values you show must end up **inside a `Text`**, never loose inside a `View`.
=== task
Finish the `WeatherRow` component. It receives two props, `city` and `temp`, and returns a `Text` with `testID="weatherRow"` that shows the city, a colon, a space, the temperature and `°C`. For example, `city="Oslo"` and `temp={4}` show `Oslo: 4°C`.

`App` already renders three rows. Don't change `App`.
=== hint
Destructure the props with `function WeatherRow({ city, temp })` and write `{city}: {temp}°C` inside the `Text`.
=== starter
import { View, Text } from "react-native";

function WeatherRow() {
  // Use the city and temp props
  return <Text testID="weatherRow">Oslo: 4°C</Text>;
}

export default function App() {
  return (
    <View>
      <WeatherRow city="Oslo" temp={4} />
      <WeatherRow city="Cairo" temp={31} />
      <WeatherRow city="Tokyo" temp={18} />
    </View>
  );
}
=== solution
import { View, Text } from "react-native";

function WeatherRow({ city, temp }) {
  return (
    <Text testID="weatherRow">
      {city}: {temp}°C
    </Text>
  );
}

export default function App() {
  return (
    <View>
      <WeatherRow city="Oslo" temp={4} />
      <WeatherRow city="Cairo" temp={31} />
      <WeatherRow city="Tokyo" temp={18} />
    </View>
  );
}
=== tests
expr | App shows three weather rows | $$(tid("weatherRow")).length === 3
expr | The second row is Cairo: 31°C | text($$(tid("weatherRow"))[1]) === "Cairo: 31°C"
expr | Works with any city and temperature | (await render(WeatherRow, { city: "Lima", temp: 19 }), text(tid("weatherRow")) === "Lima: 19°C")
expr | Works with negative temperatures | (await render(WeatherRow, { city: "Nuuk", temp: -7 }), text(tid("weatherRow")) === "Nuuk: -7°C")
