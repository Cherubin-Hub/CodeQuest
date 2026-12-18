---
title: Operator Overloading
kind: theory_practice
---
=== theory
When Python sees `a + b`, it actually calls `a.__add__(b)`. Define that method and your own objects can use `+`. The same trick works for other operators:

| Operator | Method |
|---|---|
| `a + b` | `__add__` |
| `a - b` | `__sub__` |
| `a * b` | `__mul__` |
| `a / b` | `__truediv__` |

These methods should **return a new object** and leave both inputs unchanged, just like `2 + 3` doesn't change the 2.

```python
class Water:
    def __init__(self, ml):
        self.ml = ml

    def __add__(self, other):
        return Water(self.ml + other.ml)

    def __mul__(self, times):
        return Water(self.ml * times)

    def __rmul__(self, times):
        return self * times

jug = Water(250) + Water(100)
print(jug.ml, (jug * 2).ml, (3 * jug).ml)
```

```
350 700 1050
```

Why `__rmul__`? For `3 * jug`, Python first asks the int `3` how to multiply by a `Water`. It doesn't know, so Python asks `jug.__rmul__(3)`, the "reflected" version, instead.
=== task
Players in a dungeon game collect loot. Finish the `Loot` class:

1. `__add__(self, other)`: return a **new** `Loot` whose `gold` and `gems` are the sums of both.
2. `__mul__(self, times)`: return a new `Loot` with `gold` and `gems` multiplied by `times`.
3. `__rmul__(self, times)`: make `2 * loot` work too.

Keep the given lines at the bottom. Expected output:

```
55 gold, 3 gems
45 gold, 3 gems
80 gold, 4 gems
40 gold, 2 gems
```
=== hint
`return Loot(self.gold + other.gold, self.gems + other.gems)`. In `__rmul__`, you can simply `return self * times`.
=== starter
class Loot:
    def __init__(self, gold, gems):
        self.gold = gold
        self.gems = gems

    def __str__(self):
        return f"{self.gold} gold, {self.gems} gems"

    # Your code here: __add__, __mul__ and __rmul__


chest = Loot(40, 2)
bag = Loot(15, 1)
print(chest + bag)
print(bag * 3)
print(2 * chest)
print(chest)
=== solution
class Loot:
    def __init__(self, gold, gems):
        self.gold = gold
        self.gems = gems

    def __str__(self):
        return f"{self.gold} gold, {self.gems} gems"

    def __add__(self, other):
        return Loot(self.gold + other.gold, self.gems + other.gems)

    def __mul__(self, times):
        return Loot(self.gold * times, self.gems * times)

    def __rmul__(self, times):
        return self * times


chest = Loot(40, 2)
bag = Loot(15, 1)
print(chest + bag)
print(bag * 3)
print(2 * chest)
print(chest)
=== tests
expr | + returns a new Loot and changes neither side | (lambda a, b: (lambda c: isinstance(c, Loot) and (c.gold, c.gems) == (7, 9) and (a.gold, a.gems, b.gold, b.gems) == (3, 4, 4, 5))(a + b))(Loot(3, 4), Loot(4, 5))
expr | Loot * number scales it | (lambda c: isinstance(c, Loot) and (c.gold, c.gems) == (12, 3))(Loot(4, 1) * 3)
expr | number * Loot works too | (lambda c: isinstance(c, Loot) and (c.gold, c.gems) == (10, 6))(2 * Loot(5, 3))
code | Defines __add__ | /def\s+__add__\s*\(/
output | Prints the loot | 55 gold, 3 gems\n45 gold, 3 gems\n80 gold, 4 gems\n40 gold, 2 gems
=== quiz
? Which method runs for `basket - fruit`?
- `__minus__`
+ `__sub__`
- `__rsub__`
- `__del__`
> Subtraction calls `__sub__` on the left-hand object.

? A class defines `__mul__` but not `__rmul__`. What happens with `4 * item`?
- It works, because Python swaps the sides automatically
+ It raises a `TypeError`
- It returns `None`
> The int `4` doesn't know how to multiply by your object, and without `__rmul__` the object can't help either, so Python gives up.

? Why should `__add__` return a new object instead of changing `self`?
- Python requires every method to return a new object
+ Because `a + b` shouldn't quietly change `a`, just like `2 + 3` doesn't change `2`
- New objects are faster to create
> People expect `+` to give a fresh result. Changing `self` would cause surprising bugs, for example when the same object is used in several sums.
