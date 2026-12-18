## f-strings
```python
f"Lives: {lives - 1}"     # any expression inside {}
f"Price: {cost:.2f}"      # 2 decimals → 9.50
f"{n:.0f}"                # rounded, no decimals
f"[{name:>8}]"            # right-align in 8 spaces
```
An expression is anything that produces a value, like `price * 2`.

## print() sep and end
```python
print("a", "b", "c", sep="-")   # a-b-c
print("Loading", end="...")     # no newline
print("done")                   # Loading...done
```

## type()
| Value | `type()` shows |
|---|---|
| `7` | `<class 'int'>` |
| `2.5` | `<class 'float'>` |
| `"hi"` | `<class 'str'>` |
| `True` | `<class 'bool'>` |
| `None` | `<class 'NoneType'>` |

## Converting
```python
int("42")      # 42
float("1.5")   # 1.5
int(3.9)       # 3  (cuts off, no rounding)
float(8)       # 8.0
str(12)        # "12"
int("3.5")     # ValueError! use float()
```

## round()
```python
round(2 / 3, 2)   # 0.67
round(7.8)        # 8
round(2.5)        # 2  (halfway goes to the even number)
round(3.5)        # 4
```
`round()` gives a new number; `:.2f` only changes how it is shown. `:.0f` rounds halfway values to the even number too.
