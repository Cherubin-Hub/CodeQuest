## Arithmetic
| Op | Example | Result |
|----|---------|--------|
| `+` `-` `*` | `8 * 2` | `16` |
| `/` | `7 / 2` | `3.5` |
| `//` | `17 // 5` | `3` |
| `%` | `17 % 5` | `2` |
| `**` | `2 ** 3` | `8` |

`*` `/` before `+` `-`; use `( )` to change the order.

## Shortcuts
```python
xp += 50     # xp = xp + 50
hp -= 10
coins *= 2
price /= 2   # becomes a float
```

## Comparison
```python
score == 100   # equal
score != 0     # not equal
score >= 80    # also > < <=
```
Results are `True` or `False`. `=` stores, `==` compares.

## f-strings
```python
print(f"Score: {score}")
```
