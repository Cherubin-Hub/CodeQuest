## useEffect
```jsx
import { useState, useEffect } from "react";

useEffect(() => {
  console.log("Track changed to " + track);
}, [track]);
```
Runs **after** the screen is drawn.

| Dependency array | Runs |
|---|---|
| `[track]` | first render + when `track` changes |
| `[]` | once, after the first render |
| none | after every render |

## Timer with cleanup
```jsx
useEffect(() => {
  if (!running) return;
  const id = setInterval(() => {
    setSeconds((s) => s + 1);
  }, 1000);
  return () => clearInterval(id);
}, [running]);
```
- The returned function is the **cleanup**: it runs before the effect re-runs and when the component goes away.
- Use an updater `(s) => s + 1` inside timers to avoid stale values.

## Platform
```jsx
import { Platform } from "react-native";

<Text>Running on {Platform.OS}</Text>

const label = Platform.select({
  ios: "Done",
  android: "OK",
  default: "Close",
});

const styles = StyleSheet.create({
  header: { paddingTop: Platform.OS === "ios" ? 48 : 16 },
});
```
| Where | `Platform.OS` |
|---|---|
| iPhone | `"ios"` |
| Android | `"android"` |
| CodeQuest Preview | `"web"` (so `select` uses `default`) |
