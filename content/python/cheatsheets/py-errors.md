## try / except
```python
try:
    cups = int("twelve")
except ValueError:
    cups = 0              # runs only if int() failed
print(cups)               # 0
```

## Common exceptions

| Exception | Raised by |
|---|---|
| `ValueError` | `int("abc")`, `float("cheap")` |
| `KeyError` | `menu["missing"]` |
| `IndexError` | `shelf[99]` |
| `ZeroDivisionError` | `10 // 0` |

## Several except blocks
```python
try:
    share = supplies[item][day] // crew
except KeyError:
    share = "unknown supply"
except IndexError:
    share = "no reading"
except (ZeroDivisionError, ValueError):
    share = "bad numbers"
```
The first matching block runs; unlisted errors still crash.

## else and finally
```python
try:
    temp = float(text)
except ValueError:
    print("unreadable")
else:
    print(temp)           # only when no error
finally:
    print("done")         # always
```

## Reading the exception
```python
try:
    int("ten")
except ValueError as e:
    print(e)                  # invalid literal for int() with base 10: 'ten'
    print(type(e).__name__)   # ValueError
```

## Raising your own
```python
def rental_cost(hours, rate):
    if hours <= 0:
        raise ValueError("hours must be positive")
    return hours * rate
```

## Validate, then collect
```python
ok, errors = [], []
for n, row in enumerate(rows, start=1):
    try:
        value = validate(row)
    except ValueError as e:
        errors.append(f"#{n}: {e}")
    else:
        ok.append(value)
```

## Tips
- Catch specific types, never a bare `except:`.
- Keep `try` short; put success code in `else`.
- Use `finally` for clean-up that must always happen.
