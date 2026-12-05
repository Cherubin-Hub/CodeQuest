## Flex container
```css
.row {
  display: flex;
  flex-direction: row;
}
```
`display: flex` goes on the parent; its direct children become flex items.

| `flex-direction` | Items flow |
|---|---|
| `row` (default) | left to right |
| `column` | top to bottom |
| `row-reverse` | right to left |
| `column-reverse` | bottom to top |

## Main axis: justify-content
| Value | Result |
|---|---|
| `flex-start` | packed at the start |
| `center` | packed in the middle |
| `flex-end` | packed at the end |
| `space-between` | edges touch, equal gaps between |
| `space-around` | equal space around each item |
| `space-evenly` | all gaps equal |

## Cross axis: align-items
| Value | Result |
|---|---|
| `stretch` (default) | fill the height |
| `flex-start` | top |
| `center` | vertical middle |
| `flex-end` | bottom |
| `baseline` | text lines up |

## Wrap and gap
```css
.gallery {
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
}
```
`gap` only adds space between items. `gap: 24px 8px` sets row gap, then column gap.

## Growing and shrinking
```css
.sidebar {
  flex: 0 0 200px;
}

.content {
  flex: 1;
}
```
`flex: grow shrink basis`. `flex: 1` takes the leftover space.

## Nav bar pattern
```css
.topbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
```
