---
title: Filtering in Comprehensions
kind: theory_practice
---
=== theory
Add an `if` at the **end** of a comprehension and only the items that pass the test make it into the new list:

```python
hikes_km = [3.5, 12.0, 6.2, 18.4, 4.8]
easy = [km for km in hikes_km if km < 6]
print(easy)
```

```
[3.5, 4.8]
```

The pattern is `[expression for item in iterable if condition]`. Python checks the condition first; when it's `False`, the item is skipped.

You can transform and filter at the same time, and you can unpack tuples in the loop part, just like in a `for` loop:

```python
trails = [("Pine Loop", 4), ("Eagle Ridge", 14), ("Fern Gully", 7)]
names = [name.upper() for name, km in trails if km > 5]
print(names)
```

```
['EAGLE RIDGE', 'FERN GULLY']
```

This replaces the classic "empty list, `for`, `if`, `append`" pattern with one readable line. If the condition gets long, give it a name with a small helper function and call it inside the comprehension.
=== task
A hiking club keeps its trails as `(name, km)` tuples.

1. Create `short_walks` with a comprehension: the **distances** from `distances` that are **less than 8**.
2. Write a function `long_trails(trails, min_km)` that returns the **names** of the trails whose distance is **at least** `min_km`, in their original order. Use a comprehension with `if`.

The starter prints both. Expected output:

```
[3.2, 7.0, 5.5]
['Eagle Ridge', 'Summit Path']
```
=== hint
Unpack in the loop part: `[name for name, km in trails if ...]`. "At least" means `>=`.
=== starter
distances = [3.2, 12.5, 7.0, 15.8, 5.5]
trails = [
    ("Pine Loop", 4.5),
    ("Eagle Ridge", 14.0),
    ("Fern Gully", 7.5),
    ("Summit Path", 21.2),
]

short_walks = []  # replace with a comprehension


def long_trails(trails, min_km):
    # Your code here
    return []


print(short_walks)
print(long_trails(trails, 10))
=== solution
distances = [3.2, 12.5, 7.0, 15.8, 5.5]
trails = [
    ("Pine Loop", 4.5),
    ("Eagle Ridge", 14.0),
    ("Fern Gully", 7.5),
    ("Summit Path", 21.2),
]

short_walks = [d for d in distances if d < 8]


def long_trails(trails, min_km):
    return [name for name, km in trails if km >= min_km]


print(short_walks)
print(long_trails(trails, 10))
=== tests
expr | short_walks keeps distances under 8 | short_walks == [3.2, 7.0, 5.5]
expr | long_trails() filters by min_km | long_trails([("A", 5), ("B", 9), ("C", 12)], 9) == ["B", "C"] and long_trails([("A", 5)], 6) == []
code | Uses if inside a comprehension | /\[[^\]]*\bfor\b[^\]]*\bif\b[^\]]*\]/
nocode | No .append() | /\.append\s*\(/
output | Prints both lists | [3.2, 7.0, 5.5]\n['Eagle Ridge', 'Summit Path']
=== quiz
? What does this print?
```python
tickets = [5, 12, 8, 20]
print([t for t in tickets if t >= 10])
```
- `[5, 8]`
+ `[12, 20]`
- `[True, False, True, False]`
- `[False, True, False, True]`
> Only the items whose condition is `True` are kept. The expression `t` keeps them unchanged.

? Where does the filtering `if` go in a list comprehension?
- Before the expression: `[if x > 0 x for x in nums]`
- Between the expression and `for`: `[x if x > 0 for x in nums]`
+ After the `for` part: `[x for x in nums if x > 0]`
> The filter comes last. `[x if x > 0 for x in nums]` is a syntax error.

? What does this print?
```python
pets = [("Rex", 3), ("Tilly", 11), ("Moss", 7)]
print([name for name, age in pets if age < 8])
```
+ `['Rex', 'Moss']`
- `['Tilly']`
- `[3, 7]`
> Each tuple is unpacked into `name` and `age`. The ages 3 and 7 pass the test, and the expression keeps the names.
