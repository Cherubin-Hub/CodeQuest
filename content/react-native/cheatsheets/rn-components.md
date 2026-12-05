## Your own component
```jsx
function StreakBanner() {
  return (
    <View>
      <Text>🔥 5-day streak!</Text>
    </View>
  );
}

export default function App() {
  return <StreakBanner />;
}
```
Capitalized function that returns JSX made of core components.

## Props
```jsx
function BatteryLevel({ device, percent }) {
  return <Text>{device}: {percent}%</Text>;
}

<BatteryLevel device="Watch" percent={40} />
```
| Value | How to pass it |
|---|---|
| String | `name="Rex"` |
| Number, boolean, object | `age={3}` |

## children
```jsx
function Bubble({ title, children }) {
  return (
    <View style={styles.bubble}>
      <Text>{title}</Text>
      {children}
    </View>
  );
}

<Bubble title="Mia">
  <Text>On my way! 🚲</Text>
</Bubble>
```
Whatever sits between the tags arrives as `children`.

## Style prop
```jsx
function Chip({ label, style }) {
  return (
    <View style={[styles.chip, style]}>
      <Text>{label}</Text>
    </View>
  );
}
```
Later array items win; `undefined` is skipped.

## Variant prop
```jsx
<Text style={[styles.text, size === "large" && styles.big]}>
```
| Pattern | Use it for |
|---|---|
| `style` prop | One-off tweaks from the caller |
| `size="large"` | A small set of preset looks |
