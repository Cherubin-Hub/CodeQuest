---
title: Step 3: Renting and Returning
kind: theory_practice
xp: 15
---
=== theory
Now the fleet can do real business. Renting needs two things:

- **Validation.** Refuse unknown bikes, silly hour counts and bikes that are already out, by raising `ValueError` with a clear message. The caller decides what to do with it.
- **Pricing strategies.** Riverside has a standard price, a member discount and a day pass. Each one is a small function `(bike, hours) -> cost`, and `rent()` simply calls whichever one it's handed. A new deal next summer means one new function, not an edit to `Fleet`.

```python
def happy_hour(bike, hours):
    return bike.hourly_rate * hours / 2

fleet.rent("C-01", "Ola", 2, happy_hour)
```
=== task
1. Write three pricing strategies below the second `# Step 3` comment:
   - `standard_price(bike, hours)`: `hourly_rate * hours`
   - `member_price(bike, hours)`: 20% off the standard price (`* 0.8`)
   - `day_pass(bike, hours)`: the standard price, but never more than 6 hours' worth (`hourly_rate * 6`)
2. In `Fleet.__init__`, add an empty list `rentals`.
3. Add `rent(self, code, rider, hours, pricing)` to `Fleet`. Check in this order and raise `ValueError` with these messages:
   - code not in the fleet: `Unknown bike: <code>`
   - `hours` less than 1: `Hours must be at least 1`
   - bike not available: `Bike <code> is already out`

   Otherwise mark the bike unavailable, create a `Rental` whose cost is `pricing(bike, hours)` rounded to 2 decimals, append it to `rentals` and return it.
4. Add `return_bike(self, code)`: raise `ValueError("Unknown bike: <code>")` for unknown codes and `ValueError("Bike <code> is not out")` if the bike is available. Otherwise make it available again.
5. Run this at the end:

```python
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
Maya rented E-03: $27.00
Leo rented M-07: $39.00
Ana rented C-02: $6.40
Refused: Bike E-03 is already out
Refused: Unknown bike: Z-00
Refused: Hours must be at least 1
Out now: ['C-02', 'M-07']
```
=== hint
Look the bike up with `self._bikes[code]` after checking `code not in self`. For the day pass, `min()` of the two prices does the capping.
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

    # Step 3: add self.rentals to __init__, then write rent() and return_bike() here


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

# Step 3: write the pricing strategies, then rent and return bikes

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
=== tests
output | Prints the rentals and the refusals | C-02 | city | $4.00/h\nE-03 | electric | $9.00/h\nM-07 | mountain | $6.50/h\nC-01 | city | $4.00/h\nRental(bike_code='C-01', rider='Maya', hours=2, cost=0.0)\nRiverside fleet: 4 bikes\nTrue False\nCodes: C-02, E-03, M-07, C-01\nRefused: Duplicate bike: C-01\nMaya rented E-03: $27.00\nLeo rented M-07: $39.00\nAna rented C-02: $6.40\nRefused: Bike E-03 is already out\nRefused: Unknown bike: Z-00\nRefused: Hours must be at least 1\nOut now: ['C-02', 'M-07']
expr | The pricing strategies compute the right costs | (lambda b: standard_price(b, 3) == 15.0 and member_price(b, 3) == 12.0 and day_pass(b, 4) == 20.0 and day_pass(b, 9) == 30.0)(Bike("T-1", BikeType.CITY, 5.0))
expr | rent() returns a rounded Rental, records it and marks the bike out | (lambda f, b: (f.add(b), f.rent("T-1", "Ivy", 3, member_price) == Rental("T-1", "Ivy", 3, 8.0) and not b.available and len(f.rentals) == 1)[-1])(Fleet("Test"), Bike("T-1", BikeType.CITY, 3.333))
expr | rent() accepts any new pricing strategy | (lambda f: (f.add(Bike("T-2", BikeType.MOUNTAIN, 8.0)), f.rent("T-2", "Kim", 2, lambda bike, hours: 1.234).cost == 1.23)[-1])(Fleet("Test"))
expr | return_bike() makes a rented bike available again | (lambda f, b: (f.add(b), f.rent("T-3", "Ola", 1, standard_price), f.return_bike("T-3"), b.available)[-1])(Fleet("Test"), Bike("T-3", BikeType.ELECTRIC, 9.0))
expr | return_bike() refuses unknown bikes and bikes that aren't out | __import__("unittest").TestCase().assertRaisesRegex(ValueError, "^Bike C-01 is not out$", fleet.return_bike, "C-01") is None and __import__("unittest").TestCase().assertRaisesRegex(ValueError, "^Unknown bike: Q-5$", fleet.return_bike, "Q-5") is None
