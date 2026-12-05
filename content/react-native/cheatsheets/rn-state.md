## useState
```jsx
import { useState } from "react";
import { View, Text, Pressable } from "react-native";

export default function App() {
  const [steps, setSteps] = useState(0);
  return (
    <Pressable onPress={() => setSteps(steps + 1)}>
      <Text>Steps: {steps}</Text>
    </Pressable>
  );
}
```
`useState` comes from `"react"`. Calling the setter re-renders the screen.

## Boolean show / hide
```jsx
const [open, setOpen] = useState(false);

<Pressable onPress={() => setOpen(!open)}>
  <Text>{open ? "Hide" : "Show"}</Text>
</Pressable>
{open && <Text>Secret level unlocked 🔓</Text>}
```
Keep the left side of `&&` a real boolean: a bare `0` outside `Text` crashes on a phone.

## Switch
```jsx
const [alerts, setAlerts] = useState(true);

<Switch value={alerts} onValueChange={setAlerts} />
```
| Prop | Meaning |
|---|---|
| `value` | current boolean from state |
| `onValueChange` | called with the new boolean |
| `trackColor` | `{ false: "#ccc", true: "#22c55e" }` |
| `thumbColor` | color of the round knob |

## Several values and updater functions
```jsx
const [score, setScore] = useState(0);
const [lives, setLives] = useState(3);

setScore((s) => s + 10);
setLives((l) => l - 1);
```
| Write | When |
|---|---|
| `setX(5)` | the new value doesn't depend on the old one |
| `setX((x) => x + 1)` | based on the previous value, safe to repeat |

## Keep a number in range
```jsx
setVolume((v) => Math.min(10, v + 1));
setVolume((v) => Math.max(0, v - 1));
```
