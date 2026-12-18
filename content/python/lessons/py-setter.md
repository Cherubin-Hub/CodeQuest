---
title: Validating with Setters
kind: theory_practice
---
=== theory
A property can also control **writing**. Add a setter with `@<name>.setter`, and every assignment runs your code first. That's the perfect place to reject bad values with `raise ValueError(...)`.

```python
class Bike:
    def __init__(self, model, gears):
        self.model = model
        self.gears = gears          # runs the setter too!

    @property
    def gears(self):
        return self._gears

    @gears.setter
    def gears(self, value):
        if value < 1:
            raise ValueError(f"A bike needs at least 1 gear, got {value}")
        self._gears = value

city = Bike("Commuter", 7)
city.gears = 21          # fine
city.gears = 0           # ValueError
```

Three things to notice:

- Both methods share the name `gears`. The getter comes first with `@property`, then the setter with `@gears.setter`.
- The real value lives in an internal attribute, `self._gears`. Writing `self.gears = value` inside the setter would call the setter again, forever.
- `__init__` assigns `self.gears`, not `self._gears`, so bad values are caught when the object is created, too.

Outside code still writes a plain `city.gears = 21`, and the rule can't be skipped.
=== task
Create a class `Cake` for a bakery. `__init__(self, name, price)` stores `name` and sets `self.price = price` so the setter runs.

- The `price` property returns `self._price`.
- The `price` setter raises `ValueError` with the message `"Price must be above 0, got <value>"` when the value is `0` or less. Otherwise it stores the value in `self._price`.

The program at the bottom is already written. It should print:

```
Lemon Drizzle: $18.50
Lemon Drizzle: $21.00
Error: Price must be above 0, got -4
Error: Price must be above 0, got 0
Lemon Drizzle: $21.00
```
=== hint
Write `@property` above `def price(self):`, then `@price.setter` above a second `def price(self, value):`.
=== starter
class Cake:
    def __init__(self, name, price):
        self.name = name
        self.price = price

    # Add the price property and its setter here


cake = Cake("Lemon Drizzle", 18.5)
print(f"{cake.name}: ${cake.price:.2f}")
cake.price = 21
print(f"{cake.name}: ${cake.price:.2f}")

try:
    cake.price = -4
except ValueError as e:
    print("Error:", e)

try:
    Cake("Free Muffin", 0)
except ValueError as e:
    print("Error:", e)

print(f"{cake.name}: ${cake.price:.2f}")
=== solution
class Cake:
    def __init__(self, name, price):
        self.name = name
        self.price = price

    @property
    def price(self):
        return self._price

    @price.setter
    def price(self, value):
        if value <= 0:
            raise ValueError(f"Price must be above 0, got {value}")
        self._price = value


cake = Cake("Lemon Drizzle", 18.5)
print(f"{cake.name}: ${cake.price:.2f}")
cake.price = 21
print(f"{cake.name}: ${cake.price:.2f}")

try:
    cake.price = -4
except ValueError as e:
    print("Error:", e)

try:
    Cake("Free Muffin", 0)
except ValueError as e:
    print("Error:", e)

print(f"{cake.name}: ${cake.price:.2f}")
=== tests
expr | The setter accepts good prices | (lambda c: (setattr(c, "price", 7.25), c.price == 7.25 and c._price == 7.25)[-1])(Cake("Tart", 3))
expr | The setter rejects bad prices | __import__("unittest").TestCase().assertRaises(ValueError, setattr, Cake("Pie", 5), "price", -1) is None
expr | Creating a cake checks the price | __import__("unittest").TestCase().assertRaises(ValueError, Cake, "Scone", 0) is None
code | Uses @price.setter | /@price\.setter/
output | Prints the bakery log | Lemon Drizzle: $18.50\nLemon Drizzle: $21.00\nError: Price must be above 0, got -4\nError: Price must be above 0, got 0\nLemon Drizzle: $21.00
=== quiz
? Why does the setter store the value in `self._price` instead of `self.price`?
- Because setters can only write private attributes
+ Because `self.price = value` would call the setter again, endlessly
- Because `self.price` is read-only inside the class
> Assigning to `self.price` runs the setter. Storing in `self._price` ends the chain.

? What does this print?
```python
class Bag:
    def __init__(self, kg):
        self.kg = kg

    @property
    def kg(self):
        return self._kg

    @kg.setter
    def kg(self, value):
        if value > 20:
            raise ValueError("Too heavy")
        self._kg = value

b = Bag(12)
try:
    b.kg = 25
except ValueError:
    print("Kept", b.kg)
```
- `Kept 25`
+ `Kept 12`
- An uncaught `ValueError`
> The setter raises before storing anything, so `_kg` keeps its old value, `12`.

? Why should `__init__` write `self.price = price` rather than `self._price = price`?
+ So the setter's validation also runs when the object is created
- Because `_price` can't be created inside `__init__`
- It makes no difference
> Going through the property means a bad starting value is rejected too.
