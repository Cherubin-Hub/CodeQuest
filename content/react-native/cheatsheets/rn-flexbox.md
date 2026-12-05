## Direction
```jsx
row: { flexDirection: "row" }
```
| `flexDirection` | Main axis |
|---|---|
| `"column"` (default) | top to bottom |
| `"row"` | left to right |

## justifyContent (main axis)
```jsx
bar: { flexDirection: "row", justifyContent: "space-between" }
```
| Value | Result |
|---|---|
| `"flex-start"` | at the start (default) |
| `"center"` | in the middle |
| `"flex-end"` | at the end |
| `"space-between"` | edges + equal gaps |
| `"space-evenly"` | equal gaps everywhere |

## alignItems (cross axis)
```jsx
header: { alignItems: "center" }
```
| Value | Result |
|---|---|
| `"stretch"` | fill the cross axis (default) |
| `"center"` | centered |
| `"flex-start"` / `"flex-end"` | start / end |

Use `alignSelf` on one child to override.

## Perfect center
```jsx
center: { flex: 1, justifyContent: "center", alignItems: "center" }
```

## flex
```jsx
<View style={{ flex: 1 }}>
  <View style={{ flex: 2 }} />
  <View style={{ flex: 1 }} />
</View>
```
Free space is shared 2:1. The root screen usually has `flex: 1`.

## Spacing
```jsx
card: {
  paddingHorizontal: 20,
  paddingVertical: 12,
  marginBottom: 16,
  gap: 8,
}
```
| Property | Space |
|---|---|
| `padding` | inside the box |
| `margin` | outside the box |
| `gap` | between children |
