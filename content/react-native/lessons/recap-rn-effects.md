---
title: Recap: Effects and Platform
kind: mastery
---
=== theory
Quick recap:

- `useEffect(fn, [deps])` runs after rendering, then again only when a dependency changes.
- A timer starts inside an effect and is stopped by the **cleanup** it returns: `return () => clearInterval(id);`.
- Updater functions like `setSeconds((s) => s + 1)` keep timers from using stale values.
- `Platform.OS` and `Platform.select` adapt the app to iOS, Android or web (the Preview is `"web"`).

Put it all together in a study focus timer.
=== task
Build a study stopwatch that counts **up**. Keep two state values: `seconds` (starts `0`) and `running` (starts `false`).

1. The `Text` with `testID="elapsed"` shows the seconds followed by `s` (e.g. `0s`, `1s`).
2. The `Pressable` with `testID="toggle"` switches `running` on and off. Its `Text` reads `Start` when stopped and `Pause` while running.
3. The `Pressable` with `testID="reset"` (text `Reset`) stops the timer and sets `seconds` back to `0`.
4. A `useEffect` with `[running]` as dependencies starts a `setInterval` every `1000` ms while running (adding 1 with an updater function) and cleans it up with `clearInterval`.
5. The same effect also logs `Timer running` when `running` is `true` and `Timer paused` when it's `false`. (So the console shows `Timer paused` when the app opens.)
6. The `Text` with `testID="footer"` shows `Focus mode on ` followed by `Platform.OS` (in the Preview: `Focus mode on web`).
=== hint
Start the effect with `console.log(running ? "Timer running" : "Timer paused");`, then `if (!running) return;` before creating the interval.
=== starter
import { useState, useEffect } from "react";
import { View, Text, Pressable, StyleSheet, Platform } from "react-native";

export default function App() {
  // Add seconds and running state, and the timer effect

  return (
    <View style={styles.screen}>
      <Text style={styles.label}>📚 Focus session</Text>
      <Text testID="elapsed" style={styles.time}>0s</Text>
      <View style={styles.row}>
        <Pressable testID="toggle" style={styles.button}>
          <Text style={styles.buttonText}>Start</Text>
        </Pressable>
        <Pressable testID="reset" style={styles.button}>
          <Text style={styles.buttonText}>Reset</Text>
        </Pressable>
      </View>
      <Text testID="footer" style={styles.footer}>Focus mode on ...</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, justifyContent: "center", alignItems: "center", gap: 16 },
  label: { fontSize: 18, color: "#6b7280" },
  time: { fontSize: 56, fontWeight: "700" },
  row: { flexDirection: "row", gap: 12 },
  button: { backgroundColor: "#4f46e5", paddingVertical: 12, paddingHorizontal: 20, borderRadius: 10 },
  buttonText: { color: "white", fontWeight: "700" },
  footer: { color: "#9ca3af" },
});
=== solution
import { useState, useEffect } from "react";
import { View, Text, Pressable, StyleSheet, Platform } from "react-native";

export default function App() {
  const [seconds, setSeconds] = useState(0);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    console.log(running ? "Timer running" : "Timer paused");
    if (!running) return;
    const id = setInterval(() => {
      setSeconds((s) => s + 1);
    }, 1000);
    return () => clearInterval(id);
  }, [running]);

  function reset() {
    setRunning(false);
    setSeconds(0);
  }

  return (
    <View style={styles.screen}>
      <Text style={styles.label}>📚 Focus session</Text>
      <Text testID="elapsed" style={styles.time}>{seconds}s</Text>
      <View style={styles.row}>
        <Pressable testID="toggle" style={styles.button} onPress={() => setRunning(!running)}>
          <Text style={styles.buttonText}>{running ? "Pause" : "Start"}</Text>
        </Pressable>
        <Pressable testID="reset" style={styles.button} onPress={reset}>
          <Text style={styles.buttonText}>Reset</Text>
        </Pressable>
      </View>
      <Text testID="footer" style={styles.footer}>Focus mode on {Platform.OS}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, justifyContent: "center", alignItems: "center", gap: 16 },
  label: { fontSize: 18, color: "#6b7280" },
  time: { fontSize: 56, fontWeight: "700" },
  row: { flexDirection: "row", gap: 12 },
  button: { backgroundColor: "#4f46e5", paddingVertical: 12, paddingHorizontal: 20, borderRadius: 10 },
  buttonText: { color: "white", fontWeight: "700" },
  footer: { color: "#9ca3af" },
});
=== tests
expr | Start counts up and the button says Pause | (await press(tid("toggle")), await wait(1100), text(tid("elapsed")) === "1s" && text(tid("toggle")) === "Pause")
expr | Pressing twice pauses before any tick | (await press(tid("toggle")), await press(tid("toggle")), await wait(1100), text(tid("elapsed")) === "0s" && text(tid("toggle")) === "Start")
expr | The effect logs paused, then running | (await press(tid("toggle")), logs().join("|") === "Timer paused|Timer running")
expr | Reset stops and goes back to 0s | (await press(tid("toggle")), await press(tid("reset")), await wait(1100), text(tid("elapsed")) === "0s" && text(tid("toggle")) === "Start")
expr | Footer uses Platform.OS | text(tid("footer")) === "Focus mode on web" && !/Focus mode on web/.test(String(App))
code | Cleans up the interval | /clearInterval\(/
