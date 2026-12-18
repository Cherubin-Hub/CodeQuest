---
title: Equality with __eq__
kind: theory_practice
---
=== theory
Make two objects with the same data and `==` still says `False`. By default, Python only treats an object as equal to **itself**. Teach it what "equal" means by writing `__eq__`:

```python
class Coin:
    def __init__(self, year, metal):
        self.year = year
        self.metal = metal

    def __eq__(self, other):
        if not isinstance(other, Coin):
            return NotImplemented
        return (self.year, self.metal) == (other.year, other.metal)

print(Coin(1999, "gold") == Coin(1999, "gold"))  # True
```

Returning `NotImplemented` (not `False`) says "I don't know how to compare with that". Python then tries the other side, and finally falls back to `False` for `==`.

There's a catch. Once you define `__eq__`, Python removes the default `__hash__`, so the objects can't go in a set or be dict keys. Add one back, built from the **same fields** you compare:

```python
    def __hash__(self):
        return hash((self.year, self.metal))
```

Rule of thumb: objects that are equal must have equal hashes.
=== task
At the farmers' market, a seed stall wants to spot duplicate packets. Finish the `Seed` class:

1. `__eq__(self, other)`: return `NotImplemented` if `other` is not a `Seed`. Otherwise two seeds are equal when both `plant` and `variety` match.
2. `__hash__(self)`: return the hash of a tuple of `plant` and `variety`.

Keep the given lines at the bottom. Expected output:

```
True
False
False
2
False
```
=== hint
Compare tuples: `(self.plant, self.variety) == (other.plant, other.variety)`. Hash that same tuple in `__hash__`.
=== starter
class Seed:
    def __init__(self, plant, variety):
        self.plant = plant
        self.variety = variety

    # Your code here: __eq__ and __hash__


a = Seed("tomato", "Cherry")
b = Seed("tomato", "Cherry")
c = Seed("basil", "Thai")
print(a == b)
print(a == c)
print(a is b)
print(len({a, b, c}))
print(a == "tomato")
=== solution
class Seed:
    def __init__(self, plant, variety):
        self.plant = plant
        self.variety = variety

    def __eq__(self, other):
        if not isinstance(other, Seed):
            return NotImplemented
        return (self.plant, self.variety) == (other.plant, other.variety)

    def __hash__(self):
        return hash((self.plant, self.variety))


a = Seed("tomato", "Cherry")
b = Seed("tomato", "Cherry")
c = Seed("basil", "Thai")
print(a == b)
print(a == c)
print(a is b)
print(len({a, b, c}))
print(a == "tomato")
=== tests
expr | Equal when plant and variety match | Seed("kale", "Red") == Seed("kale", "Red") and Seed("kale", "Red") != Seed("kale", "Blue") and Seed("kale", "Red") != Seed("leek", "Red")
expr | Equal seeds have equal hashes | hash(Seed("pea", "Snow")) == hash(Seed("pea", "Snow")) and len({Seed("pea", "Snow"), Seed("pea", "Snow")}) == 1
expr | Returns NotImplemented for other types | Seed("pea", "Snow").__eq__(5) is NotImplemented
code | Defines __eq__ and __hash__ | /def\s+__eq__[\s\S]*def\s+__hash__|def\s+__hash__[\s\S]*def\s+__eq__/
output | Prints the comparison results | True\nFalse\nFalse\n2\nFalse
=== quiz
? A class has no `__eq__`. What does this print?
```python
class Crate:
    def __init__(self, label):
        self.label = label

print(Crate("apples") == Crate("apples"))
```
- `True`
+ `False`
- A `TypeError`
> Without `__eq__`, `==` checks whether both sides are the very same object. These are two separate objects.

? Why should `__eq__` return `NotImplemented` when `other` is a different type?
- It raises an error that stops the program
+ It lets Python try the other object's comparison, then fall back to `False`
- It makes `==` always return `True`
> `NotImplemented` is a signal, not an error. Python asks the other side next, and for `==` it ends with `False` if nobody knows.

? You add `__eq__` to a class but no `__hash__`. What happens when you put its objects in a set?
- The set uses `__eq__` instead and works fine
- Duplicates are silently kept
+ You get a `TypeError`, because the objects are now unhashable
> Defining `__eq__` sets `__hash__` to `None`. Add a `__hash__` based on the same fields to use the objects in sets and as dict keys.
