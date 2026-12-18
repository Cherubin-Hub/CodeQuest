## Creating and reading
```python
menu = {"bagel": 2.25, "muffin": 2.75}
empty = {}
menu["bagel"]      # 2.25
menu["scone"]      # KeyError: 'scone'
len(menu)          # 2 (number of pairs)
```

## Adding, changing, removing
```python
menu["scone"] = 3.0          # add a new key
menu["bagel"] = 2.5          # replace a value
del menu["muffin"]           # delete (KeyError if missing)
price = menu.pop("scone")    # delete and return the value
menu.pop("tart", None)       # default instead of KeyError
```

## Safe lookups
| Code | Missing key gives |
|------|-------------------|
| `d[k]` | `KeyError` |
| `d.get(k)` | `None` |
| `d.get(k, 0)` | `0` |
| `k in d` | `False` (checks keys, not values) |

## Looping
```python
for key in d:                  # keys
for value in d.values():       # values
for key, value in d.items():   # pairs, unpacked
sum(d.values())
", ".join(d.keys())
```
Don't add or delete keys while looping over the same dict.

## Counting and totals
```python
counts = {}
for word in words:
    counts[word] = counts.get(word, 0) + 1

totals = {}
for name, minutes in sessions:
    totals[name] = totals.get(name, 0) + minutes
```

## Nested data
```python
rows = [{"name": "Fern", "km": 4.5}, {"name": "Ridge", "km": 11.0}]
rows[1]["name"]                # 'Ridge'

groups = {}
for row in rows:
    key = row["name"][0]
    if key not in groups:
        groups[key] = []       # create the list first
    groups[key].append(row["name"])
```
