## Build a multi-line string
```python
result = ""
for row in range(1, n + 1):
    line = ""
    for col in range(1, row + 1):
        if col > 1:
            line += " "      # space between, not after
        line += str(col)
    result += line
    if row < n:
        result += "\n"       # no trailing newline
```

## Min and max by hand
```python
low = numbers[0]             # start with the first item, not 0
high = numbers[0]
for n in numbers:
    if n < low:
        low = n
    if n > high:
        high = n
```

## Money formatting
```python
total = sum([45.5, 12.0])
print(f"${total:.2f}")       # $57.50
print(0.1 + 0.2)             # 0.30000000000000004 (floats aren't exact)
print(f"{0.1 + 0.2:.2f}")    # 0.30
```

## Return messages, print later
```python
def status(total, limit):
    if total > limit:
        return f"Over by ${total - limit:.2f}"
    elif total < limit:
        return f"Under by ${limit - total:.2f}"
    return "Exactly on target!"
```

## Final checklist
| Check | Why |
|---|---|
| `return` vs `print` | tests call your function |
| Edge cases (0, 1 item, negatives) | hard-coded answers break |
| Exact spacing | output tests compare text |
