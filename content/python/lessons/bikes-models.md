---
title: Step 1: Bikes and Rentals
kind: theory_practice
xp: 15
---
=== theory
Riverside Bikes rents city bikes, mountain bikes and e-bikes by the hour, and they've asked you to build their rental system. Over four steps you'll grow it from simple data models into a fleet that rents, returns and reports.

Every good system starts with its data. Two **dataclasses** will hold it: a `Bike` and a `Rental`. The kind of bike is a fixed set of choices, which is exactly what an **Enum** is for: `BikeType.CITY` can't be misspelled the way `"ctiy"` can.

```python
class Size(Enum):
    SMALL = "small"
    LARGE = "large"

@dataclass
class Helmet:
    size: Size
    in_stock: bool = True
```
=== task
1. Write an Enum `BikeType` with `CITY = "city"`, `MOUNTAIN = "mountain"` and `ELECTRIC = "electric"`.
2. Write a dataclass `Bike` with the fields `code`, `kind` (a `BikeType`), `hourly_rate` and `available` (default `True`).
3. Write a dataclass `Rental` with the fields `bike_code`, `rider`, `hours` and `cost` (default `0.0`).
4. Uncomment the program. It prints each bike as `<code> | <kind value> | $<rate with 2 decimals>/h`, then prints a sample `Rental`.

Expected output:

```
C-02 | city | $4.00/h
E-03 | electric | $9.00/h
M-07 | mountain | $6.50/h
C-01 | city | $4.00/h
Rental(bike_code='C-01', rider='Maya', hours=2, cost=0.0)
```
=== hint
Dataclass fields need annotations: `code: str`, `kind: BikeType`, `hourly_rate: float`, `available: bool = True`.
=== starter
# Riverside Bikes rental system
from dataclasses import dataclass
from enum import Enum

# 1. BikeType enum

# 2. Bike dataclass

# 3. Rental dataclass


# 4. The program (uncomment it when your classes are ready)
# bikes = [
#     Bike("C-02", BikeType.CITY, 4.0),
#     Bike("E-03", BikeType.ELECTRIC, 9.0),
#     Bike("M-07", BikeType.MOUNTAIN, 6.5),
#     Bike("C-01", BikeType.CITY, 4.0),
# ]
#
# for bike in bikes:
#     print(f"{bike.code} | {bike.kind.value} | ${bike.hourly_rate:.2f}/h")
#
# print(Rental("C-01", "Maya", 2))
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
=== tests
output | Prints the bikes and a sample rental | C-02 | city | $4.00/h\nE-03 | electric | $9.00/h\nM-07 | mountain | $6.50/h\nC-01 | city | $4.00/h\nRental(bike_code='C-01', rider='Maya', hours=2, cost=0.0)
expr | BikeType has the three kinds | [kind.value for kind in BikeType] == ["city", "mountain", "electric"] and BikeType("mountain") is BikeType.MOUNTAIN
expr | Bike is a dataclass that starts available | Bike("X-1", BikeType.ELECTRIC, 8.5).available is True and Bike("X-1", BikeType.ELECTRIC, 8.5) == Bike("X-1", BikeType.ELECTRIC, 8.5)
expr | Rental's cost defaults to 0.0 | Rental("A-1", "Zoe", 3).cost == 0.0 and Rental("A-1", "Zoe", 3, 12.5).hours == 3
code | Uses @dataclass | /@dataclass/
code | BikeType is an Enum | /class\s+BikeType\s*\(\s*Enum\s*\)/
