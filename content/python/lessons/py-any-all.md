---
title: any() and all()
kind: theory_practice
---
=== theory
Two built-ins answer yes-or-no questions about a whole collection:

- `any(items)` is `True` if **at least one** item is truthy.
- `all(items)` is `True` if **every** item is truthy.

They pair perfectly with a comprehension that produces `True`/`False` values:

```python
trail_km = [4.5, 12.0, 7.2]
print(any([km > 10 for km in trail_km]))   # True
print(all([km > 5 for km in trail_km]))    # False
```

When the comprehension is the only argument, you can **drop the square brackets**:

```python
print(any(km > 10 for km in trail_km))
```

Without brackets, Python doesn't build a list first. It hands over the values one at a time, and `any()` stops at the first `True` (`all()` stops at the first `False`). This form is called a generator expression, and you'll meet it again later.

Watch the empty case: `any([])` is `False` (nothing is true), but `all([])` is `True` (nothing breaks the rule).
=== task
An aquarium keeps a list of tank dicts. Write three functions using `any()` or `all()`:

1. `all_stocked(tanks)`: `True` if **every** tank has at least one fish in its `"fish"` list.
2. `any_too_warm(tanks, limit)`: `True` if **any** tank's `"temp"` is above `limit`.
3. `has_fish(tanks, species)`: `True` if **any** tank's `"fish"` list contains `species`.

The starter prints the results. Expected output:

```
False
True
True
False
True
```
=== hint
`all(len(t["fish"]) > 0 for t in tanks)`. For `has_fish`, check `species in t["fish"]` for each tank.
=== starter
def all_stocked(tanks):
    # Your code here
    pass


def any_too_warm(tanks, limit):
    # Your code here
    pass


def has_fish(tanks, species):
    # Your code here
    pass


tanks = [
    {"name": "Reef", "temp": 25, "fish": ["clownfish", "tang"]},
    {"name": "Kelp", "temp": 14, "fish": ["rockfish"]},
    {"name": "Lagoon", "temp": 27, "fish": []},
]

print(all_stocked(tanks))
print(any_too_warm(tanks, 26))
print(has_fish(tanks, "tang"))
print(has_fish(tanks, "octopus"))
print(all_stocked([]))
=== solution
def all_stocked(tanks):
    return all(len(t["fish"]) > 0 for t in tanks)


def any_too_warm(tanks, limit):
    return any(t["temp"] > limit for t in tanks)


def has_fish(tanks, species):
    return any(species in t["fish"] for t in tanks)


tanks = [
    {"name": "Reef", "temp": 25, "fish": ["clownfish", "tang"]},
    {"name": "Kelp", "temp": 14, "fish": ["rockfish"]},
    {"name": "Lagoon", "temp": 27, "fish": []},
]

print(all_stocked(tanks))
print(any_too_warm(tanks, 26))
print(has_fish(tanks, "tang"))
print(has_fish(tanks, "octopus"))
print(all_stocked([]))
=== tests
expr | all_stocked checks every tank | all_stocked([{"fish": ["eel"]}, {"fish": ["ray", "cod"]}]) is True and all_stocked([{"fish": ["eel"]}, {"fish": []}]) is False
expr | any_too_warm compares against the limit | any_too_warm([{"temp": 20}, {"temp": 22}], 21) is True and any_too_warm([{"temp": 20}, {"temp": 21}], 21) is False
expr | has_fish finds a species in any tank | has_fish([{"fish": ["eel"]}, {"fish": ["ray"]}], "ray") is True and has_fish([{"fish": ["eel"]}], "ray") is False
code | Uses any() and all() | /\ball\s*\([\s\S]*\bany\s*\(|\bany\s*\([\s\S]*\ball\s*\(/
output | Prints the five checks | False\nTrue\nTrue\nFalse\nTrue
=== quiz
? What does this print?
```python
print(any([]), all([]))
```
- `False False`
+ `False True`
- `True True`
> With no items, nothing is true, so `any` is `False`. Nothing breaks the rule either, so `all` is `True`.

? What does this print?
```python
print(all(n % 2 == 0 for n in [2, 4, 7]))
```
- `True`
+ `False`
- `[True, True, False]`
> 7 is odd, so one check is `False` and `all()` returns `False`. It returns a single bool, not a list.

? What does `any(["", 0, "ok"])` return?
+ `True`
- `False`
- `"ok"`
> `""` and `0` are falsy, but `"ok"` is truthy, so at least one item is true. `any()` always returns a bool.
