## Creating sets
```python
badges = {"gold", "silver", "gold"}   # {'gold', 'silver'}
empty = set()                          # {} would be a dict!
unique = set(["a", "b", "a"])          # from a list
```

## Changing and checking
```python
badges.add("bronze")       # no effect if already there
badges.remove("gold")      # KeyError if missing
badges.discard("ruby")     # never fails
"silver" in badges         # fast membership check
len(badges)
```

## No order
```python
badges[0]                  # TypeError: no indexes
print(sorted(badges))      # sorted list, same every time
```

## Set operations
| Operator | Method | Keeps |
|----------|--------|-------|
| `a \| b` | `a.union(b)` | in either |
| `a & b` | `a.intersection(b)` | in both |
| `a - b` | `a.difference(b)` | in `a` only |
| `a ^ b` | `a.symmetric_difference(b)` | in exactly one |

## Removing duplicates
```python
len(set(items))                  # how many different
list(dict.fromkeys(items))       # dedupe, keep order

seen = set()
result = []
for item in items:
    if item not in seen:         # compare item.lower() to ignore case
        seen.add(item)
        result.append(item)
```
