---
title: Timers and Cleanup
kind: theory_practice
---
=== theory
Countdowns, stopwatches and "resend code in 30s" labels all use a timer. Start it in a `useEffect` and **return a cleanup function** that stops it:

```jsx
const [seconds, setSeconds] = useState(0);
const [running, setRunning] = useState(false);

useEffect(() => {
  if (!running) return;
  const id = setInterval(() => {
    setSeconds((s) => s + 1);
  }, 1000);
  return () => clearInterval(id);
}, [running]);
```

How it works:

- When `running` becomes `true`, the effect starts an interval that ticks every 1000 ms.
- The **updater function** `(s) => s + 1` always gets the latest value, so the timer never uses a stale number.
- When `running` changes again, or the screen goes away, React calls the cleanup first, and `clearInterval` stops the old timer. Without it, timers pile up and keep running in the background, draining the phone's battery.

Press start in the Preview and watch the number change.
=== task
Build a workout rest timer that counts **down** from 10.

1. Add a state value `running` that starts as `false`.
2. `Start` (`testID="start"`) sets `running` to `true`; `Pause` (`testID="pause"`) sets it to `false`.
3. Add a `useEffect` with `[running]` as dependencies. When `running` is `true`, start a `setInterval` that runs every `1000` ms and lowers `seconds` by 1 with an updater function, never going below `0`. Return a cleanup that calls `clearInterval`.

The `Text` with `testID="time"` already shows the seconds followed by `s` (e.g. `10s`, then `9s`).
=== hint
Inside the interval: `setSeconds((s) => (s > 0 ? s - 1 : 0));`. Don't forget `return () => clearInterval(id);`.
=== starter
import { useState, useEffect } from "react";
import { View, Text, Pressable, StyleSheet } from "react-native";

export default function App() {
  const [seconds, setSeconds] = useState(10);
  // Add the running state here

  // Add the timer effect here

  return (
    <View style={styles.screen}>
      <Text style={styles.label}>Rest</Text>
      <Text testID="time" style={styles.time}>{seconds}s</Text>
      <View style={styles.row}>
        <Pressable testID="start" style={styles.button}>
          <Text style={styles.buttonText}>Start</Text>
        </Pressable>
        <Pressable testID="pause" style={styles.button}>
          <Text style={styles.buttonText}>Pause</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, justifyContent: "center", alignItems: "center", gap: 12 },
  label: { fontSize: 18, color: "#6b7280" },
  time: { fontSize: 64, fontWeight: "700" },
  row: { flexDirection: "row", gap: 12 },
  button: { backgroundColor: "#ef4444", paddingVertical: 12, paddingHorizontal: 20, borderRadius: 10 },
  buttonText: { color: "white", fontWeight: "700" },
});
=== solution
import { useState, useEffect } from "react";
import { View, Text, Pressable, StyleSheet } from "react-native";

export default function App() {
  const [seconds, setSeconds] = useState(10);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => {
      setSeconds((s) => (s > 0 ? s - 1 : 0));
    }, 1000);
    return () => clearInterval(id);
  }, [running]);

  return (
    <View style={styles.screen}>
      <Text style={styles.label}>Rest</Text>
      <Text testID="time" style={styles.time}>{seconds}s</Text>
      <View style={styles.row}>
        <Pressable testID="start" style={styles.button} onPress={() => setRunning(true)}>
          <Text style={styles.buttonText}>Start</Text>
        </Pressable>
        <Pressable testID="pause" style={styles.button} onPress={() => setRunning(false)}>
          <Text style={styles.buttonText}>Pause</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, justifyContent: "center", alignItems: "center", gap: 12 },
  label: { fontSize: 18, color: "#6b7280" },
  time: { fontSize: 64, fontWeight: "700" },
  row: { flexDirection: "row", gap: 12 },
  button: { backgroundColor: "#ef4444", paddingVertical: 12, paddingHorizontal: 20, borderRadius: 10 },
  buttonText: { color: "white", fontWeight: "700" },
});
=== tests
expr | The timer waits until Start is pressed | (await wait(1100), text(tid("time")) === "10s")
expr | After Start it counts down to 9s | (await press(tid("start")), await wait(1100), text(tid("time")) === "9s")
expr | Pause stops the countdown | (await press(tid("start")), await press(tid("pause")), await wait(1100), text(tid("time")) === "10s")
code | Uses setInterval in an effect | /useEffect\([\s\S]*setInterval\(/
code | Cleans up with clearInterval | /clearInterval\(/
