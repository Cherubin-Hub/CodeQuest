## Ternary: one or the other
```jsx
<p>{lives > 0 ? "Keep playing!" : "Game over"}</p>

{loggedIn ? <button>Log out</button> : <button>Log in</button>}
```
`condition ? ifTrue : ifFalse`. It's an expression, so it works inside `{}`.

## &&: something or nothing
```jsx
{hasMap && <p>You carry a treasure map.</p>}
{unread > 0 && <p>You have {unread} new messages</p>}
```
React skips `false`, `null` and `undefined`, but **prints `0`**. Use a comparison (`count > 0`) on the left, not a bare number.

## Early return null
```jsx
function SaleBanner({ discount }) {
  if (discount === 0) {
    return null;
  }
  return <div className="banner">{discount}% off!</div>;
}
```
`if` statements go **before** the `return`, never inside JSX. Returning `null` renders nothing.

## Conditional className and style
```jsx
<li
  className={thirsty ? "thirsty" : "happy"}
  style={{ color: thirsty ? "red" : "green" }}
>
  {name}
</li>
```

## Which one?
| Situation | Use |
| --- | --- |
| Two possible outputs | `cond ? a : b` |
| Show or hide one thing | `cond && <X />` |
| Hide the whole component | `if (...) return null;` |
| Change how it looks | ternary in `className` / `style` |

## Common mistakes
- `{count && ...}` shows `0` when `count` is `0`
- Writing `if` inside `{}` in JSX → syntax error (use a ternary)
- Forgetting the `:` part of a ternary

## Zero and empty results
Use an explicit boolean such as `items.length > 0` before `&&`: otherwise a zero count can render as text. Explain an empty collection rather than leaving the interface blank.
