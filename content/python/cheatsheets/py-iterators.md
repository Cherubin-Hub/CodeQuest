## iter() and next()
```python
crates = ["pears", "figs"]
it = iter(crates)
next(it)            # 'pears'
next(it)            # 'figs'
next(it, "none")    # 'none' (default instead of StopIteration)
```

## Iterator classes
```python
class Countup:
    def __init__(self, stop):
        self.n = 0
        self.stop = stop

    def __iter__(self):
        return self

    def __next__(self):
        if self.n >= self.stop:
            raise StopIteration
        self.n += 1
        return self.n
```

## Generator functions
```python
def every_other(items):
    for i in range(0, len(items), 2):
        yield items[i]

gen = every_other(["a", "b", "c"])
list(gen)   # ['a', 'c']
list(gen)   # [] (one-shot)
```
- Calling the function runs nothing; it returns a generator.
- Each `yield` hands out a value and pauses.
- `while True:` with `yield` makes an endless, lazy sequence.

## Generator expressions
```python
prices = [3.5, 8.0, 12.25]
sum(p for p in prices)               # 23.75
max(p for p in prices if p < 10)     # 8.0
any(p > 10 for p in prices)          # True
sum(1 for p in prices if p > 5)      # 2  (counting)
", ".join(str(p) for p in prices)
```

## itertools
| Tool | Example | Result |
|---|---|---|
| `count` | `count(5, 5)` | 5, 10, 15, ... |
| `islice` | `islice(count(), 3)` | 0, 1, 2 |
| `chain` | `chain([1, 2], [3])` | 1, 2, 3 |
| `combinations` | `combinations("abc", 2)` | ab, ac, bc |
| `groupby` | `groupby(sorted_items, key=f)` | (key, group) pairs |

```python
from itertools import groupby

shifts = sorted(shifts, key=lambda s: s["day"])   # sort first!
for day, group in groupby(shifts, key=lambda s: s["day"]):
    print(day, [s["name"] for s in group])
```

## Pipelines
```python
def clean(lines):
    for line in lines:
        if line.strip():
            yield line.strip()

def loud(words):
    for w in words:
        yield w.upper()

list(loud(clean(["hi", "", "yo "])))   # ['HI', 'YO']
```
