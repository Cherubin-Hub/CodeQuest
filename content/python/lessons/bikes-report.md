---
title: Step 4: The Fleet Report
kind: theory_practice
xp: 15
---
=== theory
Last step: an end-of-day report, cheapest bikes first. Instead of passing a `key=` to `sorted()` every time, teach the bikes how to compare themselves. Once `Bike` has `__lt__`, a plain `sorted(fleet)` works, because `sorted()` only needs `<` between items, and it can take any iterable, including your `Fleet`.

Tuples compare item by item, which makes tie-breaks easy:

```python
def __lt__(self, other):
    return (self.price, self.name) < (other.price, other.name)
```

Add `__str__` so `print(bike)` shows a friendly line, and a `revenue` **property** that adds up the rentals. The report then reads almost like English.
=== task
1. Inside the `Bike` dataclass, add:
   - `__lt__(self, other)`: a bike sorts before another when its `hourly_rate` is lower. Break ties by `code`, alphabetically.
   - `__str__(self)`: returns `<code> <kind value> $<rate with 2 decimals>/h <status>`, where the kind value is left-aligned in a width of 8 (`:<8`) and status is `available` or `rented`. For example `C-01 city     $4.00/h available`.
2. Inside `Fleet`, add:
   - a `revenue` property: the sum of the `cost` of every rental.
   - `report(self)`: prints `<name> report`, then every bike in `sorted(self)` order (print the bike itself), then `Revenue: $<revenue with 2 decimals>`.
3. Call `fleet.report()` at the end.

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
Maya rented E-03: $27.00
Leo rented M-07: $39.00
Ana rented C-02: $6.40
Refused: Bike E-03 is already out
Refused: Unknown bike: Z-00
Refused: Hours must be at least 1
Out now: ['C-02', 'M-07']
Riverside report
C-01 city     $4.00/h available
C-02 city     $4.00/h rented
M-07 mountain $6.50/h rented
E-03 electric $9.00/h available
Revenue: $72.40
```
=== hint
In `__str__`, pick the status with a conditional expression, then use `f"{self.kind.value:<8}"`. The property can `return sum(rental.cost for rental in self.rentals)`.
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

    # Step 4: add __lt__ and __str__ here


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
        self.rentals = []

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

    def rent(self, code, rider, hours, pricing):
        if code not in self:
            raise ValueError(f"Unknown bike: {code}")
        if hours < 1:
            raise ValueError("Hours must be at least 1")
        bike = self._bikes[code]
        if not bike.available:
            raise ValueError(f"Bike {code} is already out")
        bike.available = False
        rental = Rental(code, rider, hours, round(pricing(bike, hours), 2))
        self.rentals.append(rental)
        return rental

    def return_bike(self, code):
        if code not in self:
            raise ValueError(f"Unknown bike: {code}")
        bike = self._bikes[code]
        if bike.available:
            raise ValueError(f"Bike {code} is not out")
        bike.available = True

    # Step 4: add the revenue property and report() here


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


def standard_price(bike, hours):
    return bike.hourly_rate * hours


def member_price(bike, hours):
    return bike.hourly_rate * hours * 0.8


def day_pass(bike, hours):
    return min(bike.hourly_rate * hours, bike.hourly_rate * 6)


fleet.rent("E-03", "Maya", 3, standard_price)
fleet.rent("M-07", "Leo", 10, day_pass)
fleet.rent("C-02", "Ana", 2, member_price)
for rental in fleet.rentals:
    print(f"{rental.rider} rented {rental.bike_code}: ${rental.cost:.2f}")
for code, hours in [("E-03", 1), ("Z-00", 2), ("C-01", 0)]:
    try:
        fleet.rent(code, "Sam", hours, standard_price)
    except ValueError as err:
        print(f"Refused: {err}")
fleet.return_bike("E-03")
print("Out now:", [bike.code for bike in fleet if not bike.available])

# Step 4: print the fleet report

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

    def __lt__(self, other):
        return (self.hourly_rate, self.code) < (other.hourly_rate, other.code)

    def __str__(self):
        status = "available" if self.available else "rented"
        return f"{self.code} {self.kind.value:<8} ${self.hourly_rate:.2f}/h {status}"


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
        self.rentals = []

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

    def rent(self, code, rider, hours, pricing):
        if code not in self:
            raise ValueError(f"Unknown bike: {code}")
        if hours < 1:
            raise ValueError("Hours must be at least 1")
        bike = self._bikes[code]
        if not bike.available:
            raise ValueError(f"Bike {code} is already out")
        bike.available = False
        rental = Rental(code, rider, hours, round(pricing(bike, hours), 2))
        self.rentals.append(rental)
        return rental

    def return_bike(self, code):
        if code not in self:
            raise ValueError(f"Unknown bike: {code}")
        bike = self._bikes[code]
        if bike.available:
            raise ValueError(f"Bike {code} is not out")
        bike.available = True

    @property
    def revenue(self):
        return sum(rental.cost for rental in self.rentals)

    def report(self):
        print(f"{self.name} report")
        for bike in sorted(self):
            print(bike)
        print(f"Revenue: ${self.revenue:.2f}")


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


def standard_price(bike, hours):
    return bike.hourly_rate * hours


def member_price(bike, hours):
    return bike.hourly_rate * hours * 0.8


def day_pass(bike, hours):
    return min(bike.hourly_rate * hours, bike.hourly_rate * 6)


fleet.rent("E-03", "Maya", 3, standard_price)
fleet.rent("M-07", "Leo", 10, day_pass)
fleet.rent("C-02", "Ana", 2, member_price)
for rental in fleet.rentals:
    print(f"{rental.rider} rented {rental.bike_code}: ${rental.cost:.2f}")
for code, hours in [("E-03", 1), ("Z-00", 2), ("C-01", 0)]:
    try:
        fleet.rent(code, "Sam", hours, standard_price)
    except ValueError as err:
        print(f"Refused: {err}")
fleet.return_bike("E-03")
print("Out now:", [bike.code for bike in fleet if not bike.available])

fleet.report()
=== tests
output | Prints the sorted fleet report | C-02 | city | $4.00/h\nE-03 | electric | $9.00/h\nM-07 | mountain | $6.50/h\nC-01 | city | $4.00/h\nRental(bike_code='C-01', rider='Maya', hours=2, cost=0.0)\nRiverside fleet: 4 bikes\nTrue False\nCodes: C-02, E-03, M-07, C-01\nRefused: Duplicate bike: C-01\nMaya rented E-03: $27.00\nLeo rented M-07: $39.00\nAna rented C-02: $6.40\nRefused: Bike E-03 is already out\nRefused: Unknown bike: Z-00\nRefused: Hours must be at least 1\nOut now: ['C-02', 'M-07']\nRiverside report\nC-01 city     $4.00/h available\nC-02 city     $4.00/h rented\nM-07 mountain $6.50/h rented\nE-03 electric $9.00/h available\nRevenue: $72.40
expr | Bikes sort by rate, then by code | Bike("B-1", BikeType.CITY, 3.0) < Bike("A-1", BikeType.CITY, 5.0) and Bike("A-1", BikeType.CITY, 5.0) < Bike("B-1", BikeType.CITY, 5.0) and not (Bike("B-1", BikeType.CITY, 5.0) < Bike("A-1", BikeType.CITY, 5.0))
expr | str() of a bike shows its details and status | str(Bike("X-1", BikeType.ELECTRIC, 12.5, False)) == "X-1 electric $12.50/h rented" and str(Bike("Y-2", BikeType.CITY, 3.0)) == "Y-2 city     $3.00/h available"
expr | revenue is a property that sums the rentals | isinstance(type(fleet).__dict__.get("revenue"), property) and abs(fleet.revenue - 72.4) < 1e-9
code | Defines __lt__ | /def\s+__lt__\s*\(/
code | Sorts the fleet with sorted() | /sorted\s*\(\s*self\s*\)/
