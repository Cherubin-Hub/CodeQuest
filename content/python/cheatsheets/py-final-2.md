## Clean and count words
```python
from collections import Counter

words = [w.strip(".,!?:;").lower() for w in text.split()]
counts = Counter(w for w in words if w)   # skip empty strings
counts["drums"]                           # 3
```

## Rank with tie-breaks
```python
# highest count first, then A to Z
ranked = sorted(counts.items(), key=lambda pair: (-pair[1], pair[0]))
top_three = ranked[:3]
```
`most_common()` keeps ties in first-seen order. Use your own `key` when ties need a rule.

## Parse, validate, raise
```python
def parse(line):
    parts = [p.strip() for p in line.split(",")]
    if len(parts) != 3:
        raise ValueError("expected 3 fields")
    name, kind, raw = parts
    try:
        amount = float(raw)
    except ValueError:
        raise ValueError(f"bad amount {raw}")
    return name, kind, amount
```

## Keep going, collect errors
```python
errors = []
for number, line in enumerate(lines, start=1):
    try:
        name, kind, amount = parse(line)
    except ValueError as error:
        errors.append(f"Line {number}: {error}")
        continue
    totals[name] = totals.get(name, 0) + amount
```

## Several sort rules at once
```python
table.sort(key=lambda row: (
    -row["points"],                       # most points first
    -(row["scored"] - row["conceded"]),   # then goal difference
    row["team"],                          # then name
))
```

## Aligned columns
```python
print(f"{'Team':<9}{'Pts':>5}")
print(f"{name:<9}{points:>5}")
print(f"{balance:>8.2f}")                 # width 8, 2 decimals
```
