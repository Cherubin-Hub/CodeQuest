---
title: Sorting Objects with __lt__
kind: theory_practice
---
=== theory
`sorted()`, `min()` and `max()` compare items with `<`. For your own objects, `<` calls the `__lt__` ("less than") method. Without it you get `TypeError: '<' not supported`.

```python
class Parcel:
    def __init__(self, kg):
        self.kg = kg

    def __lt__(self, other):
        return self.kg < other.kg
```

That's enough for `sorted()`, but `>=` or `<=` would still fail. Writing all four methods by hand is boring, so the `functools` module has a helper. Put `@total_ordering` above the class, define `__eq__` and `__lt__`, and it fills in `<=`, `>` and `>=` for you:

```python
from functools import total_ordering

@total_ordering
class Parcel:
    ...  # __init__, __eq__ and __lt__
```

Need a tie-break? Compare **tuples**. Tuples compare item by item, so `(5, "Ann") < (5, "Bo")` is `True`: equal first items, so the second decides.

```python
    def __lt__(self, other):
        return (self.kg, self.label) < (other.kg, other.label)
```
=== task
A hiking club wants its trails listed from shortest to longest. Finish the `Hike` class:

1. Decorate the class with `@total_ordering` (already imported).
2. `__eq__(self, other)`: hikes are equal when both `km` and `name` match.
3. `__lt__(self, other)`: compare by `km` first, then by `name` to break ties.

Keep the given lines at the bottom. Expected output:

```
Lake Path (5 km)
Fern Gully (12 km)
Ridge Loop (12 km)
Summit Push (18 km)
False
Summit Push (18 km)
```
=== hint
In both methods, compare the tuple `(self.km, self.name)` with `(other.km, other.name)`.
=== starter
from functools import total_ordering


class Hike:
    def __init__(self, name, km):
        self.name = name
        self.km = km

    def __str__(self):
        return f"{self.name} ({self.km} km)"

    # Your code here: __eq__ and __lt__, and @total_ordering on the class


hikes = [Hike("Ridge Loop", 12), Hike("Lake Path", 5), Hike("Fern Gully", 12), Hike("Summit Push", 18)]
for hike in sorted(hikes):
    print(hike)
print(Hike("A", 3) >= Hike("B", 3))
print(max(hikes))
=== solution
from functools import total_ordering


@total_ordering
class Hike:
    def __init__(self, name, km):
        self.name = name
        self.km = km

    def __str__(self):
        return f"{self.name} ({self.km} km)"

    def __eq__(self, other):
        return (self.km, self.name) == (other.km, other.name)

    def __lt__(self, other):
        return (self.km, self.name) < (other.km, other.name)


hikes = [Hike("Ridge Loop", 12), Hike("Lake Path", 5), Hike("Fern Gully", 12), Hike("Summit Push", 18)]
for hike in sorted(hikes):
    print(hike)
print(Hike("A", 3) >= Hike("B", 3))
print(max(hikes))
=== tests
expr | Sorts by km, then by name | [h.name for h in sorted([Hike("b", 2), Hike("a", 2), Hike("c", 1)])] == ["c", "a", "b"]
expr | Equal when km and name match | Hike("x", 1) == Hike("x", 1) and Hike("x", 1) != Hike("x", 2) and Hike("x", 1) != Hike("y", 1)
expr | All four comparisons work | Hike("x", 1) < Hike("y", 2) and Hike("y", 2) > Hike("x", 1) and Hike("x", 1) <= Hike("x", 1) and not (Hike("x", 4) >= Hike("x", 5))
code | Uses total_ordering | /@\s*(functools\.)?total_ordering/
output | Prints the sorted hikes | Lake Path (5 km)\nFern Gully (12 km)\nRidge Loop (12 km)\nSummit Push (18 km)\nFalse\nSummit Push (18 km)
=== quiz
? Which method does `sorted()` call to compare two of your objects?
- `__eq__`
+ `__lt__`
- `__gt__`
- `__cmp__`
> `sorted()` only ever asks "is this one less than that one?", which is `__lt__`.

? What does `@total_ordering` need from you?
- All six comparison methods
- Only `__lt__`
+ `__eq__` plus one of `__lt__`, `__le__`, `__gt__` or `__ge__`
> Give it equality and one ordering method, and it builds the remaining comparisons from those two.

? What does this print?
```python
print((7, "Zara") < (7, "Abe"))
```
- `True`
+ `False`
- A `TypeError`
> The first items tie at 7, so the names decide. `"Zara"` is not less than `"Abe"`.
