---
title: Your Own Components
kind: theory_practice
---
=== theory
In React Native you build screens the same way as in web React: by writing **your own components** and combining them. A component is still a function with a Capitalized name that returns JSX. The only change is what's inside: core components like `View` and `Text` instead of HTML tags.

```jsx
import { View, Text } from "react-native";

function StreakBanner() {
  return (
    <View>
      <Text>🔥 5-day streak!</Text>
    </View>
  );
}

export default function App() {
  return (
    <View>
      <StreakBanner />
      <StreakBanner />
    </View>
  );
}
```

Write a component once and use it as many times as you like. In the **Preview** above you'd see the banner twice. Splitting a screen into small pieces keeps `App` short and easy to read.
=== task
Create a component called `StepCard` (above `App`). It returns a `View` with `testID="stepCard"` containing one `Text` that says `👟 8,000 steps today`.

Then make `App` render `StepCard` **twice** inside its `View`.
=== hint
Write `function StepCard() { return (<View testID="stepCard">...</View>); }`, then put `<StepCard />` twice in `App`.
=== starter
import { View, Text } from "react-native";

// Create the StepCard component here

export default function App() {
  return (
    <View>
      <Text>Fitness Tracker</Text>
      {/* Render StepCard twice */}
    </View>
  );
}
=== solution
import { View, Text } from "react-native";

function StepCard() {
  return (
    <View testID="stepCard">
      <Text>👟 8,000 steps today</Text>
    </View>
  );
}

export default function App() {
  return (
    <View>
      <Text>Fitness Tracker</Text>
      <StepCard />
      <StepCard />
    </View>
  );
}
=== tests
code | Defines a StepCard component | /function\s+StepCard\s*\(/
expr | StepCard shows the step count | (await render(StepCard), text(tid("stepCard")) === "👟 8,000 steps today")
expr | App shows two step cards | $$(tid("stepCard")).length === 2
code | App uses <StepCard /> | /<StepCard\s*\/>/
