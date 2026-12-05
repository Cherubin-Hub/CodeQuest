## CSS variables
```css
:root {
  --sunset: #f97316;
}

.ticket {
  background-color: var(--sunset);
}
```
Names start with `--`. Change the value once, every `var(...)` updates.

## Transitions
```css
.order {
  background-color: #0f766e;
  transition: background-color 0.4s ease;
}

.order:hover,
.order:focus {
  background-color: #134e4a;
}
```
| Part | Examples |
|---|---|
| property | `background-color`, `transform`, `all` |
| duration | `0.3s`, `300ms` |
| easing | `ease`, `linear`, `ease-in-out` |

Put the `transition` on the normal rule, not the hover rule.

## Transforms
```css
.sticker {
  transform: rotate(-6deg);
}

.photo:hover {
  transform: scale(1.08);
}

.lift:hover {
  transform: translateY(-4px);
}
```
| Function | Effect |
|---|---|
| `translateX()` / `translateY()` | move |
| `scale()` | resize (1 = normal) |
| `rotate()` | turn, in `deg` |

## Keyframe animations
```css
@keyframes bob {
  from {
    transform: translateY(0);
  }
  to {
    transform: translateY(-10px);
  }
}

.buoy {
  animation: bob 2s ease-in-out infinite alternate;
}
```
Shorthand order: name, duration, easing, repeat count, direction.

## Reduced motion
```css
@media (prefers-reduced-motion: reduce) {
  .buoy {
    animation: none;
  }
}
```
