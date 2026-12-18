---
title: Recap: Encapsulation & Properties
kind: mastery
---
=== theory
Your encapsulation toolkit:

- `_name` marks an attribute as internal; `__name` is name-mangled.
- `@property` makes a computed, read-only attribute.
- `@<name>.setter` validates every assignment and raises `ValueError` for bad values. Assign through the property in `__init__` too.
- `@classmethod` builds objects from other shapes with `return cls(...)`.
- `@staticmethod` holds helpers that need neither `self` nor `cls`.

Let's build a farmers' market crate that can't hold bad data!
=== task
Create a class `Crate`. `__init__(self, item, kg, price_per_kg)` stores `item` and assigns `self.kg` and `self.price_per_kg` so the setters run.

- `kg` property and setter: raise `ValueError("kg cannot be negative")` when the value is below `0`. Store it in `self._kg`.
- `price_per_kg` property and setter: raise `ValueError("price must be above 0")` when the value is `0` or less. Store it in `self._price_per_kg`.
- `value`: a read-only property returning `round(kg * price_per_kg, 2)`.
- `@classmethod from_row(cls, row)`: the row looks like `"Carrots,15,2.40"` (item, kg, price). Turn kg and price into floats and return `cls(...)`.
- `__str__`: `"<item>: <kg> kg @ $<price_per_kg> = $<value>"`, with the price and value shown with 2 decimals.

The program at the bottom is already written. It should print:

```
Skipped Kale,-3,3.10: kg cannot be negative
Skipped Beets,10,0: price must be above 0
Carrots: 15.0 kg @ $2.40 = $36.00
Plums: 8.0 kg @ $4.25 = $34.00
Market total: $70.00
```
=== hint
Copy the setter pattern from earlier: `@property def kg(self): return self._kg`, then `@kg.setter def kg(self, value): ...`.
=== starter
class Crate:
    def __init__(self, item, kg, price_per_kg):
        self.item = item
        self.kg = kg
        self.price_per_kg = price_per_kg

    # Add the kg and price_per_kg properties with setters

    # Add the value property

    # Add from_row and __str__


rows = ["Carrots,15,2.40", "Plums,8,4.25", "Kale,-3,3.10", "Beets,10,0"]
crates = []
for row in rows:
    try:
        crates.append(Crate.from_row(row))
    except ValueError as e:
        print(f"Skipped {row}: {e}")

for crate in crates:
    print(crate)
total = sum(crate.value for crate in crates)
print(f"Market total: ${total:.2f}")
=== solution
class Crate:
    def __init__(self, item, kg, price_per_kg):
        self.item = item
        self.kg = kg
        self.price_per_kg = price_per_kg

    @property
    def kg(self):
        return self._kg

    @kg.setter
    def kg(self, value):
        if value < 0:
            raise ValueError("kg cannot be negative")
        self._kg = value

    @property
    def price_per_kg(self):
        return self._price_per_kg

    @price_per_kg.setter
    def price_per_kg(self, value):
        if value <= 0:
            raise ValueError("price must be above 0")
        self._price_per_kg = value

    @property
    def value(self):
        return round(self.kg * self.price_per_kg, 2)

    @classmethod
    def from_row(cls, row):
        item, kg, price = row.split(",")
        return cls(item, float(kg), float(price))

    def __str__(self):
        return f"{self.item}: {self.kg} kg @ ${self.price_per_kg:.2f} = ${self.value:.2f}"


rows = ["Carrots,15,2.40", "Plums,8,4.25", "Kale,-3,3.10", "Beets,10,0"]
crates = []
for row in rows:
    try:
        crates.append(Crate.from_row(row))
    except ValueError as e:
        print(f"Skipped {row}: {e}")

for crate in crates:
    print(crate)
total = sum(crate.value for crate in crates)
print(f"Market total: ${total:.2f}")
=== tests
expr | Setters reject bad values | (lambda t: t.assertRaises(ValueError, Crate, "Leek", -1, 2) is None and t.assertRaises(ValueError, setattr, Crate("Leek", 1, 2), "price_per_kg", 0) is None)(__import__("unittest").TestCase())
expr | Setters store good values | (lambda c: (setattr(c, "kg", 4), c.kg == 4 and c._kg == 4 and c.price_per_kg == 1.5)[-1])(Crate("Leek", 2, 1.5))
expr | value is a read-only computed property | isinstance(Crate.value, property) and Crate.value.fset is None and Crate("Leek", 2, 1.5).value == 3.0
expr | from_row builds a Crate | (lambda c: isinstance(c, Crate) and c.item == "Pears" and c.kg == 6.0 and c.price_per_kg == 3.5)(Crate.from_row("Pears,6,3.5"))
code | Uses a classmethod | /@classmethod\s+def\s+from_row\s*\(\s*cls/
output | Prints the market report | Skipped Kale,-3,3.10: kg cannot be negative\nSkipped Beets,10,0: price must be above 0\nCarrots: 15.0 kg @ $2.40 = $36.00\nPlums: 8.0 kg @ $4.25 = $34.00\nMarket total: $70.00
