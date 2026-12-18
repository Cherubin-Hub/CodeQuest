---
title: Step 2: The Fleet
kind: theory_practice
xp: 15
---
=== theory
A plain list of bikes works, but the shop thinks in terms of its **fleet**: how many bikes it has, whether a code belongs to it, and walking through every bike. A container class with special methods makes a `Fleet` feel like a built-in collection:

| You write | Python calls |
|---|---|
| `len(fleet)` | `fleet.__len__()` |
| `for bike in fleet:` | `fleet.__iter__()` |
| `"M-07" in fleet` | `fleet.__contains__("M-07")` |

Inside, a dict from code to bike makes lookups by code quick. Once `__contains__` exists, the class can use `in` on itself too, as in `if code in self:`.
=== task
Below the `# Step 2` comment, write a class `Fleet`:

1. `__init__(self, name)` stores `name` and an empty dict `_bikes` (bike code to `Bike`).
2. `add(self, bike)` stores the bike under its code. If that code is already in the fleet, raise `ValueError` with the message `Duplicate bike: <code>`.
3. `__len__` returns the number of bikes.
4. `__iter__` returns an iterator over the `Bike` objects, in the order they were added.
5. `__contains__(self, code)` returns whether a bike with that code is in the fleet.

Then add every bike from `bikes` to a `Fleet("Riverside")` named `fleet`, and print:

```python
print(f"{fleet.name} fleet: {len(fleet)} bikes")
print("M-07" in fleet, "X-99" in fleet)
print("Codes:", ", ".join(bike.code for bike in fleet))
try:
    fleet.add(Bike("C-01", BikeType.CITY, 5.0))
except ValueError as err:
    print(f"Refused: {err}")
```

Full expected output:

```
C-02 | city | $4.00/h
E-03 | electric | $9.00/h
M-07 | mountain | $6.50/h
C-01 | city | $4.00/h
Rental(bike_code='C-01', rider='Maya', hours=2, cost=0.0)
Riverside fleet: 4 bikes
True False
Codes: C-02, E-03, M-07, C-01
Refused: Duplicate bike: C-01
```
=== hint
`__iter__` can return `iter(self._bikes.values())`, and `add()` can start with `if bike.code in self:`.
=== starter
# Riverside Bikes rental system
from dataclasses import dataclass
from enum import Enum


class BikeType(Enum):
    CITY = "city"
    MOUNTAIN = "mountain"
    ELECTRIC = "electric"


@dataclass
class Bike:
    code: str
    kind: BikeType
    hourly_rate: float
    available: bool = True


@dataclass
class Rental:
    bike_code: str
    rider: str
    hours: int
    cost: float = 0.0


bikes = [
    Bike("C-02", BikeType.CITY, 4.0),
    Bike("E-03", BikeType.ELECTRIC, 9.0),
    Bike("M-07", BikeType.MOUNTAIN, 6.5),
    Bike("C-01", BikeType.CITY, 4.0),
]

for bike in bikes:
    print(f"{bike.code} | {bike.kind.value} | ${bike.hourly_rate:.2f}/h")

print(Rental("C-01", "Maya", 2))

# Step 2: write the Fleet class, fill a Fleet("Riverside") and print the summary

=== solution
# Riverside Bikes rental system
from dataclasses import dataclass
from enum import Enum


class BikeType(Enum):
    CITY = "city"
    MOUNTAIN = "mountain"
    ELECTRIC = "electric"


@dataclass
class Bike:
    code: str
    kind: BikeType
    hourly_rate: float
    available: bool = True


@dataclass
class Rental:
    bike_code: str
    rider: str
    hours: int
    cost: float = 0.0


bikes = [
    Bike("C-02", BikeType.CITY, 4.0),
    Bike("E-03", BikeType.ELECTRIC, 9.0),
    Bike("M-07", BikeType.MOUNTAIN, 6.5),
    Bike("C-01", BikeType.CITY, 4.0),
]

for bike in bikes:
    print(f"{bike.code} | {bike.kind.value} | ${bike.hourly_rate:.2f}/h")

print(Rental("C-01", "Maya", 2))


class Fleet:
    def __init__(self, name):
        self.name = name
        self._bikes = {}

    def add(self, bike):
        if bike.code in self:
            raise ValueError(f"Duplicate bike: {bike.code}")
        self._bikes[bike.code] = bike

    def __len__(self):
        return len(self._bikes)

    def __iter__(self):
        return iter(self._bikes.values())

    def __contains__(self, code):
        return code in self._bikes


fleet = Fleet("Riverside")
for bike in bikes:
    fleet.add(bike)

print(f"{fleet.name} fleet: {len(fleet)} bikes")
print("M-07" in fleet, "X-99" in fleet)
print("Codes:", ", ".join(bike.code for bike in fleet))
try:
    fleet.add(Bike("C-01", BikeType.CITY, 5.0))
except ValueError as err:
    print(f"Refused: {err}")
=== tests
output | Prints the fleet summary | C-02 | city | $4.00/h\nE-03 | electric | $9.00/h\nM-07 | mountain | $6.50/h\nC-01 | city | $4.00/h\nRental(bike_code='C-01', rider='Maya', hours=2, cost=0.0)\nRiverside fleet: 4 bikes\nTrue False\nCodes: C-02, E-03, M-07, C-01\nRefused: Duplicate bike: C-01
expr | len() and in work on a new fleet | (lambda f: (f.add(Bike("T-1", BikeType.CITY, 3.0)), len(f) == 1 and "T-1" in f and "T-2" not in f)[-1])(Fleet("Test"))
expr | Iterating yields the bikes in the order added | (lambda f, a, b: (f.add(a), f.add(b), list(f) == [a, b])[-1])(Fleet("Test"), Bike("Z-9", BikeType.MOUNTAIN, 7.0), Bike("A-1", BikeType.CITY, 3.0))
expr | The duplicate was not added | len(fleet) == 4 and [bike.hourly_rate for bike in fleet if bike.code == "C-01"] == [4.0]
code | Defines __len__, __iter__ and __contains__ | /^(?=[\s\S]*def\s+__len__)(?=[\s\S]*def\s+__iter__)(?=[\s\S]*def\s+__contains__)/
