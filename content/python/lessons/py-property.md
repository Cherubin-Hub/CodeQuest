---
title: Computed Attributes with @property
kind: theory_practice
---
=== theory
Some values can be worked out from other attributes. You could store them, but then they go stale when the other attributes change. A **property** computes the value fresh every time, yet reads like a normal attribute, with no parentheses.

```python
class Pizza:
    def __init__(self, slices, eaten):
        self.slices = slices
        self.eaten = eaten

    @property
    def left(self):
        return self.slices - self.eaten

party = Pizza(8, 3)
print(party.left)
party.eaten = 6
print(party.left)
```

```
5
2
```

Put `@property` on the line above a method that takes only `self` and returns a value. Then `party.left` runs the method for you.

A property without a setter is **read-only**. Trying `party.left = 10` raises an `AttributeError`, which protects the value from being set to something that doesn't match the other attributes.

Use a property when a value is quick to compute and belongs to the object. Keep a normal method when the work takes arguments or is slow.
=== task
Create a class `Tank` for an aquarium. `__init__(self, name, length, width, height)` stores all four values (in centimeters). Add two read-only properties:

- `litres`: `length * width * height / 1000`
- `max_fish`: one fish per 10 litres, as a whole number: `int(self.litres // 10)`

The program at the bottom is already written. It should print:

```
Reef: 200.0 litres, room for 20 fish
Reef: 240.0 litres, room for 24 fish
litres is read-only
```
=== hint
Write `@property` above `def litres(self):`. Inside `max_fish`, use `self.litres` without parentheses.
=== starter
class Tank:
    def __init__(self, name, length, width, height):
        self.name = name
        self.length = length
        self.width = width
        self.height = height

    # Add the litres and max_fish properties here


reef = Tank("Reef", 100, 40, 50)
print(f"{reef.name}: {reef.litres} litres, room for {reef.max_fish} fish")

reef.length = 120
print(f"{reef.name}: {reef.litres} litres, room for {reef.max_fish} fish")

try:
    reef.litres = 500
except AttributeError:
    print("litres is read-only")
=== solution
class Tank:
    def __init__(self, name, length, width, height):
        self.name = name
        self.length = length
        self.width = width
        self.height = height

    @property
    def litres(self):
        return self.length * self.width * self.height / 1000

    @property
    def max_fish(self):
        return int(self.litres // 10)


reef = Tank("Reef", 100, 40, 50)
print(f"{reef.name}: {reef.litres} litres, room for {reef.max_fish} fish")

reef.length = 120
print(f"{reef.name}: {reef.litres} litres, room for {reef.max_fish} fish")

try:
    reef.litres = 500
except AttributeError:
    print("litres is read-only")
=== tests
expr | litres and max_fish are properties | isinstance(Tank.litres, property) and isinstance(Tank.max_fish, property)
expr | Computes litres and fish | Tank("Nano", 50, 20, 30).litres == 30 and Tank("Nano", 50, 20, 30).max_fish == 3
expr | Updates when a size changes | (lambda t: (setattr(t, "height", 60), t.litres == 60 and t.max_fish == 6)[-1])(Tank("Nano", 50, 20, 30))
code | Uses @property | /@property\s+def\s+litres/
output | Prints the tank report | Reef: 200.0 litres, room for 20 fish\nReef: 240.0 litres, room for 24 fish\nlitres is read-only
=== quiz
? What does this print?
```python
class Shelf:
    def __init__(self, books):
        self.books = books

    @property
    def count(self):
        return len(self.books)

s = Shelf(["Atlas", "Haiku"])
s.books.append("Comics")
print(s.count)
```
- `2`
+ `3`
- `<bound method Shelf.count ...>`
> The property recomputes `len(self.books)` every time you read it, so it sees the new book.

? How do you read the property `total` on an object `cart`?
+ `cart.total`
- `cart.total()`
- `cart.get_total`
> A property reads like an attribute. Writing `cart.total()` would try to call the returned number.

? What happens when you assign to a property that has no setter, like `cart.total = 5`?
- The property is replaced by `5`
- Nothing; the assignment is silently ignored
+ Python raises an `AttributeError`
> Without a setter, a property is read-only.
