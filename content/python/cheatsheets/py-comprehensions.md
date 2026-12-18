## List comprehension
```python
cups = [2, 5, 3]
doubled = [c * 2 for c in cups]          # [4, 10, 6]
names = [n.title() for n in ["ivy", "kai"]]  # ['Ivy', 'Kai']
```

## Filtering with if (at the end)
```python
km = [3.5, 12.0, 6.2]
easy = [k for k in km if k < 6]          # [3.5]
trails = [("Loop", 4), ("Ridge", 14)]
long = [name for name, d in trails if d > 5]  # ['Ridge']
```

## Conditional expression
```python
label = "frost" if temp <= 0 else "mild"
fixed = [r if r != 999 else None for r in readings]
```

| Goal | Shape |
|---|---|
| Keep some items | `[x for x in data if test]` |
| Change every item | `[a if test else b for x in data]` |

## Dict comprehension
```python
stages = {s: 0 for s in ["Main", "Tent"]}   # {'Main': 0, 'Tent': 0}
prices = {"tee": 20, "cap": 15}
plus_fee = {k: v + 2 for k, v in prices.items()}
cheap = {k: v for k, v in prices.items() if v < 18}
```

## Set comprehension
```python
stalls = {s.strip().lower() for s in log}   # duplicates removed
print(sorted(stalls))                       # sets have no order
empty = set()                               # {} is an empty dict
```

## Nested comprehensions
```python
tanks = [["tang", "guppy"], ["molly"]]
flat = [f for tank in tanks for f in tank]  # outer for first
grid = [["." for c in range(3)] for r in range(2)]
```

## Which one?

| Need | Use |
|---|---|
| Every result, in order | `[...]` |
| Distinct results | `{...}` |
| Key to value lookup | `{k: v ...}` |
| Long logic, many conditions | a normal `for` loop |
